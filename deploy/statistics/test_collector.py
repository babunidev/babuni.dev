import datetime as dt
import json
from pathlib import Path
import tempfile
import threading
import unittest
from urllib.request import Request, urlopen
from urllib.error import HTTPError

from collector import Collector, catalog, connect, increment, report, validate, ZONE

class Counters(unittest.TestCase):
    def test_allowlist(self):
        allowed={"morkahja":{"overview","devlog"}}
        self.assertEqual(validate({"kind":"reader","project":"morkahja","module":"devlog"},allowed),
                         ("reader","morkahja","devlog"))
        for bad in [
            {"kind":"project","project":"invented","module":""},
            {"kind":"reader","project":"morkahja","module":"arbitrary"},
            {"kind":"page","project":"","module":"","ip":"127.0.0.1"},
            {"kind":[],"project":"","module":""},
        ]:
            self.assertIsNone(validate(bad,allowed))

    def test_aggregate_and_report(self):
        with tempfile.TemporaryDirectory() as tmp:
            db=Path(tmp)/"counts.sqlite3"
            day=dt.datetime.now(ZONE).date().isoformat()
            increment(db,("page","",""),day)
            increment(db,("page","",""),day)
            increment(db,("project","morkahja",""),day)
            with connect(db) as conn:
                self.assertEqual(conn.execute("SELECT COUNT(*) FROM counts").fetchone()[0],2)
            result=report(db,30)
            self.assertEqual(result["all_time_page_views"],2)
            self.assertEqual(result["daily_page_views"],{day:2})

    def test_http_and_release_catalog(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            (root/"morkahja.json").write_text(json.dumps([{"id":"devlog"}]))
            db=root/"counts.sqlite3"
            server=Collector(("127.0.0.1",0),db,root)
            worker=threading.Thread(target=server.serve_forever,daemon=True)
            worker.start()
            url=f"http://127.0.0.1:{server.server_port}/_statistics/event"
            def send(body,origin="https://www.babuni.dev"):
                raw=body if isinstance(body,bytes) else json.dumps(body).encode()
                req=Request(url,data=raw,headers={"Content-Type":"application/json","Origin":origin},method="POST")
                try:
                    with urlopen(req,timeout=3) as res: return res.status
                except HTTPError as exc: return exc.code
            try:
                self.assertEqual(catalog(root),{"morkahja":{"devlog"}})
                self.assertEqual(send(b"{"),400)
                self.assertEqual(send(b"\xff"),400)
                self.assertEqual(send({"kind":"reader","project":"morkahja","module":"devlog"}),204)
                self.assertEqual(send({"kind":"reader","project":"morkahja","module":"unknown"}),400)
                self.assertEqual(send({"kind":"page","project":"","module":""},"https://example.com"),403)
                with self.assertRaises(HTTPError) as err: urlopen(url,timeout=3)
                self.assertEqual(err.exception.code,404)
                self.assertEqual(len(report(db,30)["totals"]),1)
            finally:
                server.shutdown()
                worker.join()
                server.server_close()

if __name__=="__main__": unittest.main()
