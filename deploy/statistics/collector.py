#!/usr/bin/env python3
"""Private aggregate counters; no request logs, individual events or identities."""
import argparse
import datetime as dt
from contextlib import closing
import json
import os
from pathlib import Path
import re
import sqlite3
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from zoneinfo import ZoneInfo

ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
ORIGIN = "https://www.babuni.dev"
ZONE = ZoneInfo("Europe/Stockholm")
MAX_BODY = 256
SCHEMA = """CREATE TABLE IF NOT EXISTS counts (
 day TEXT NOT NULL, kind TEXT NOT NULL, project TEXT NOT NULL,
 module TEXT NOT NULL, count INTEGER NOT NULL,
 PRIMARY KEY(day,kind,project,module)) WITHOUT ROWID"""

def connect(path):
    conn = sqlite3.connect(path, timeout=5)
    try:
        conn.execute(SCHEMA)
        return conn
    except BaseException:
        conn.close()
        raise

def catalog(root):
    """Only public, current-release project/module IDs can become database keys."""
    result = {}
    for path in root.glob("*.json"):
        if not ID.fullmatch(path.stem):
            continue
        try:
            modules = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(modules, list):
                continue
            result[path.stem] = {m["id"] for m in modules if isinstance(m, dict)
                                 and isinstance(m.get("id"), str) and ID.fullmatch(m["id"])}
        except (OSError, ValueError):
            continue
    return result

def validate(data, allowed):
    if not isinstance(data, dict) or set(data) != {"kind", "project", "module"}:
        return None
    kind, project, module = (data[key] for key in ("kind","project","module"))
    if not all(isinstance(v, str) for v in (kind,project,module)):
        return None
    if kind in {"page","about"} and not project and not module:
        return kind, project, module
    if kind == "project" and project in allowed and not module:
        return kind, project, module
    if kind in {"section","reader"} and project in allowed and module in allowed[project]:
        return kind, project, module
    return None

def increment(db, event, day=None):
    day = day or dt.datetime.now(ZONE).date().isoformat()
    with closing(connect(db)) as conn, conn:
        conn.execute("""INSERT INTO counts VALUES (?,?,?,?,1)
            ON CONFLICT(day,kind,project,module) DO UPDATE SET count=count+1""",
            (day,*event))

def report(db, days):
    start = (dt.datetime.now(ZONE).date()-dt.timedelta(days=days-1)).isoformat()
    with closing(connect(db)) as conn, conn:
        rows = conn.execute("""SELECT day,kind,project,module,count FROM counts
            WHERE day>=? ORDER BY day,kind,project,module""",(start,)).fetchall()
        total = conn.execute("SELECT COALESCE(SUM(count),0) FROM counts WHERE kind='page'").fetchone()[0]
    daily, totals = {}, {}
    for day, kind, project, module, count in rows:
        if kind == "page":
            daily[day] = daily.get(day,0)+count
        key = (kind,project,module)
        totals[key] = totals.get(key,0)+count
    return {"days":days,"all_time_page_views":total,"daily_page_views":daily,
            "totals":[{"kind":k,"project":p,"module":m,"count":n}
                      for (k,p,m),n in sorted(totals.items(),key=lambda x:-x[1])]}

class Collector(HTTPServer):
    # A global in-memory rate limit, deliberately not keyed by IP.
    def __init__(self,address,db,root):
        self.db,self.root = db,root
        self.allowed,self.refreshed = {},-60.0
        self.tokens,self.updated = 120.0,time.monotonic()
        super().__init__(address,Handler)
    def accept_event(self):
        now=time.monotonic()
        self.tokens=min(120.0,self.tokens+(now-self.updated)*10.0)
        self.updated=now
        if self.tokens<1: return False
        self.tokens-=1
        return True
    def allowed_ids(self):
        now=time.monotonic()
        if now-self.refreshed>=60:
            self.allowed=catalog(self.root)
            self.refreshed=now
        return self.allowed
    def handle_error(self,request,client_address):
        # Never print a traceback containing request data or client addresses.
        pass

class Handler(BaseHTTPRequestHandler):
    def setup(self):
        self.request.settimeout(3)
        super().setup()
    def log_message(self,*args): pass
    def log_request(self,*args): pass
    def log_error(self,*args): pass
    def reply(self,status):
        self.send_response(status)
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length","0")
        self.end_headers()
    def do_POST(self):
        if self.path!="/_statistics/event":
            self.reply(404); return
        if self.headers.get("Origin")!=ORIGIN:
            self.reply(403); return
        if self.headers.get("Content-Type","").split(";")[0].strip()!="application/json":
            self.reply(415); return
        lengths=self.headers.get_all("Content-Length", [])
        if self.headers.get_all("Transfer-Encoding") or len(lengths)!=1 or not re.fullmatch(r"[0-9]{1,10}",lengths[0]):
            self.reply(400); return
        try:
            size=int(lengths[0])
            if not 0<size<=MAX_BODY:
                self.reply(413); return
            raw=self.rfile.read(size)
            if len(raw)!=size:
                self.reply(400); return
            data=json.loads(raw.decode("utf-8"))
        except (ValueError,UnicodeError,RecursionError,TimeoutError):
            self.reply(400); return
        event=validate(data,self.server.allowed_ids())
        if event is None:
            self.reply(400); return
        if not self.server.accept_event():
            self.reply(429); return
        try:
            increment(self.server.db,event)
        except sqlite3.Error:
            self.reply(503); return
        self.reply(204)
    def do_GET(self): self.reply(404)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db",type=Path,required=True)
    sub=parser.add_subparsers(dest="command",required=True)
    serve=sub.add_parser("serve")
    serve.add_argument("--catalog",type=Path,required=True)
    serve.add_argument("--port",type=int,default=8791)
    view=sub.add_parser("report")
    view.add_argument("--days",type=int,default=30)
    args=parser.parse_args()
    os.umask(0o077)
    if args.command=="report":
        if not 1<=args.days<=3660: parser.error("days must be 1–3660")
        print(json.dumps(report(args.db,args.days),indent=2))
    else:
        with closing(connect(args.db)) as conn, conn: pass
        with Collector(("127.0.0.1",args.port),args.db,args.catalog) as server:
            server.serve_forever()

if __name__=="__main__":
    main()
