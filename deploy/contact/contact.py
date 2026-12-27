#!/usr/bin/env python3
"""Contact form delivery for babuni.dev (Babuni, 2026-12-14).

Accepts one small JSON message from the About form and sends it as an e-mail
through an authenticated SMTP account. Nothing is stored: no database, no
message log. The client address is used only in memory for rate limiting.
Configuration comes from environment variables (systemd EnvironmentFile):
  CONTACT_SMTP_HOST, CONTACT_SMTP_PORT (587, STARTTLS), CONTACT_SMTP_USER,
  CONTACT_SMTP_PASSWORD, CONTACT_FROM, CONTACT_TO
"""
import argparse
import json
import os
import re
import smtplib
import ssl
import time
from collections import deque
from threading import BoundedSemaphore, Lock
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ORIGIN = "https://www.babuni.dev"
MAX_BODY = 12_000
MAX_MESSAGE = 5_000
MAX_EMAIL = 254
EMAIL = re.compile(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+\Z")
CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class Limiter:
    """At most `per_client` messages per client in `window` seconds and
    `total` per day for everyone together. Kept in memory only."""

    def __init__(self, per_client=3, window=3600, total=50, clock=time.monotonic):
        self.per_client, self.window, self.total, self.clock = per_client, window, total, clock
        self.clients = {}
        self.day = deque()
        self.lock = Lock()

    def allow(self, client):
        with self.lock:
            now = self.clock()
            for key, times in list(self.clients.items()):
                while times and now - times[0] > self.window:
                    times.popleft()
                if not times:
                    del self.clients[key]
            while self.day and now - self.day[0] > 86_400:
                self.day.popleft()
            if len(self.day) >= self.total:
                return False
            recent = self.clients.get(client)
            if recent is not None and len(recent) >= self.per_client:
                return False
            if recent is None:
                recent = self.clients[client] = deque()
            recent.append(now)
            self.day.append(now)
            return True


class ContactServer(ThreadingHTTPServer):
    """Bound concurrent requests, including slow SMTP operations."""
    request_queue_size = 32

    def __init__(self, address, handler, max_workers=16):
        self.workers = BoundedSemaphore(max_workers)
        super().__init__(address, handler)

    def process_request(self, request, client_address):
        if not self.workers.acquire(blocking=False):
            # A bounded, best-effort refusal; the reverse proxy may instead
            # report an upstream failure if the client disconnects.
            try:
                request.settimeout(0.25)
                request.sendall(b"HTTP/1.0 503 Service Unavailable\r\n"
                                b"Content-Length: 0\r\nConnection: close\r\n\r\n")
            except OSError:
                pass
            finally:
                self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except BaseException:
            self.workers.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.workers.release()

    def handle_error(self, request, client_address):
        # Do not log request content or client addresses.
        pass


def validate(data):
    """Returns (message, reply_to) or an error code. Honeypot `website` must stay empty."""
    if not isinstance(data, dict) or not set(data) <= {"message", "email", "website"}:
        return "invalid"
    if data.get("website"):
        return "spam"
    message, email = data.get("message"), data.get("email", "")
    if not isinstance(message, str) or not isinstance(email, str):
        return "invalid"
    try:
        message.encode("utf-8")
        email.encode("utf-8")
    except UnicodeEncodeError:
        return "invalid"
    message = CONTROL.sub("", message.replace("\r\n", "\n")).strip()
    email = email.strip()
    if not message:
        return "empty"
    if len(message) > MAX_MESSAGE:
        return "too-long"
    if email and (len(email) > MAX_EMAIL or not EMAIL.match(email)):
        return "email"
    return message, email or None


def compose(message, reply_to, config):
    """EmailMessage builds every header itself; visitor text never reaches a header
    except a validated address in Reply-To."""
    mail = EmailMessage()
    mail["From"] = f"babuni.dev contact form <{config['from']}>"
    mail["To"] = config["to"]
    mail["Subject"] = "Message from babuni.dev"
    mail["Date"] = formatdate(localtime=False)
    mail["Message-ID"] = make_msgid(domain=config["from"].rsplit("@", 1)[-1])
    if reply_to:
        mail["Reply-To"] = reply_to
    mail.set_content(message + "\n\n--\nSent with the contact form in About on https://www.babuni.dev/"
                     + (f"\nReply address given: {reply_to}" if reply_to else "\nNo reply address given.") + "\n")
    return mail


def send_smtp(mail, config):
    context = ssl.create_default_context()
    with smtplib.SMTP(config["host"], config["port"], timeout=20) as smtp:
        smtp.starttls(context=context)
        smtp.login(config["user"], config["password"])
        smtp.send_message(mail)


def config_from_env():
    needed = ["CONTACT_SMTP_HOST", "CONTACT_SMTP_USER", "CONTACT_SMTP_PASSWORD", "CONTACT_FROM", "CONTACT_TO"]
    missing = [name for name in needed if not os.environ.get(name)]
    if missing:
        raise SystemExit("Missing configuration: " + ", ".join(missing))
    return {"host": os.environ["CONTACT_SMTP_HOST"], "port": int(os.environ.get("CONTACT_SMTP_PORT", "587")),
            "user": os.environ["CONTACT_SMTP_USER"], "password": os.environ["CONTACT_SMTP_PASSWORD"],
            "from": os.environ["CONTACT_FROM"], "to": os.environ["CONTACT_TO"]}


def make_handler(config, limiter, send=send_smtp):
    class Handler(BaseHTTPRequestHandler):
        server_version = "contact"
        sys_version = ""

        def setup(self):
            self.request.settimeout(5)
            super().setup()

        def log_message(self, *args):  # no request log
            pass

        def reply(self, status, code):
            body = json.dumps({"result": code}).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            self.reply(404, "not-found")

        def do_POST(self):
            if self.path != "/_contact/send":
                return self.reply(404, "not-found")
            if self.headers.get("Origin") != ORIGIN:
                return self.reply(403, "origin")
            if (self.headers.get("Content-Type") or "").split(";", 1)[0].strip().lower() != "application/json":
                return self.reply(415, "type")
            lengths = self.headers.get_all("Content-Length", [])
            if self.headers.get_all("Transfer-Encoding") or len(lengths) != 1 or not re.fullmatch(r"[0-9]{1,10}", lengths[0]):
                return self.reply(400, "invalid")
            length = int(lengths[0])
            if length <= 0 or length > MAX_BODY:
                return self.reply(413, "too-long")
            try:
                raw = self.rfile.read(length)
                if len(raw) != length:
                    return self.reply(400, "invalid")
                data = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, ValueError, RecursionError, TimeoutError):
                return self.reply(400, "invalid")
            result = validate(data)
            if result == "spam":
                return self.reply(200, "sent")  # quietly drop bots
            if isinstance(result, str):
                return self.reply(400, result)
            client = self.headers.get("X-Contact-Client") or "unknown"
            if not limiter.allow(client):
                return self.reply(429, "rate")
            try:
                send(compose(*result, config), config)
            except Exception:  # SMTP or network failure: the visitor must not see success
                return self.reply(502, "delivery")
            return self.reply(200, "sent")

    return Handler


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8792)
    args = parser.parse_args()
    config = config_from_env()
    with ContactServer(("127.0.0.1", args.port), make_handler(config, Limiter())) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
