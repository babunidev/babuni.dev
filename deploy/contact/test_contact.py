import json
from concurrent.futures import ThreadPoolExecutor
import threading
import unittest
import urllib.request
import urllib.error

import contact

CONFIG = {"host": "smtp.example.test", "port": 587, "user": "sender@example.test", "password": "x",
          "from": "sender@example.test", "to": "inbox@example.test"}


class Validation(unittest.TestCase):
    def test_accepts_message_and_optional_address(self):
        self.assertEqual(contact.validate({"message": " Hi \r\nthere "}), ("Hi \nthere", None))
        self.assertEqual(contact.validate({"message": "Hi", "email": "a.b@example.org"}), ("Hi", "a.b@example.org"))

    def test_rejects(self):
        self.assertEqual(contact.validate({"message": "  "}), "empty")
        self.assertEqual(contact.validate({"message": "x" * 5001}), "too-long")
        self.assertEqual(contact.validate({"message": "Hi", "email": "a@b.c\r\nBcc: x@y.z"}), "email")
        self.assertEqual(contact.validate({"message": "Hi", "email": "not an address"}), "email")
        self.assertEqual(contact.validate({"message": "Hi", "extra": 1}), "invalid")
        self.assertEqual(contact.validate({"message": "Hi", "website": "http://spam"}), "spam")

    def test_invalid_unicode(self):
        self.assertEqual(contact.validate({"message": "\ud800"}), "invalid")

    def test_concurrent_limiter_preserves_budget(self):
        limit = contact.Limiter(per_client=3, total=10)
        clients = ["same"] * 30 + ["client-" + str(i) for i in range(50)]
        with ThreadPoolExecutor(max_workers=16) as executor:
            allowed = list(executor.map(limit.allow, clients))
        self.assertLessEqual(sum(allowed[:30]), 3)
        self.assertEqual(sum(allowed), 10)
        self.assertEqual(sum(map(len, limit.clients.values())), 10)
        self.assertTrue(all(limit.clients.values()))

    def test_headers_cannot_be_injected(self):
        mail = contact.compose("Subject: evil\n\nbody", "a@example.org", CONFIG)
        self.assertEqual(mail["Subject"], "Message from babuni.dev")
        self.assertEqual(mail["Reply-To"], "a@example.org")
        self.assertIsNone(mail["Bcc"])
        self.assertEqual(mail["To"], "inbox@example.test")

    def test_limiter(self):
        now = [0.0]
        limit = contact.Limiter(per_client=2, window=60, total=3, clock=lambda: now[0])
        self.assertTrue(limit.allow("a")); self.assertTrue(limit.allow("a")); self.assertFalse(limit.allow("a"))
        self.assertTrue(limit.allow("b")); self.assertFalse(limit.allow("c"), "daily total reached")
        now[0] = 61
        self.assertFalse(limit.allow("a"), "the daily total still holds")
        hourly = contact.Limiter(per_client=1, window=60, total=50, clock=lambda: now[0])
        self.assertTrue(hourly.allow("a")); self.assertFalse(hourly.allow("a"))
        now[0] = 122
        self.assertTrue(hourly.allow("a"), "a client may write again after the window")


class Endpoint(unittest.TestCase):
    def setUp(self):
        self.sent, self.fail = [], False
        def send(mail, config):
            if self.fail:
                raise OSError("smtp down")
            self.sent.append(mail)
        self.server = contact.ContactServer(("127.0.0.1", 0), contact.make_handler(CONFIG, contact.Limiter(per_client=2), send))
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{self.server.server_port}/_contact/send"

    def tearDown(self):
        self.server.shutdown(); self.server.server_close()

    def post(self, data, origin=contact.ORIGIN, client="1.2.3.4", content_type="application/json"):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        request = urllib.request.Request(self.url, data=body, method="POST",
                                         headers={"Content-Type": content_type, "Origin": origin, "X-Contact-Client": client})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)["result"]
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)["result"]

    def test_success_only_after_delivery(self):
        self.assertEqual(self.post({"message": "Hello"}), (200, "sent"))
        self.assertEqual(len(self.sent), 1)
        self.fail = True
        self.assertEqual(self.post({"message": "Hello"}, client="other"), (502, "delivery"))

    def test_malformed_requests_do_not_consume_delivery_budget(self):
        self.assertEqual(self.post({"message": "Hi"}, content_type="application/json-other"), (415, "type"))
        self.assertEqual(self.post(b"[" * 1500 + b"]" * 1500), (400, "invalid"))
        self.assertEqual(self.post(b'{"message":"\\ud800"}'), (400, "invalid"))
        self.assertEqual(self.sent, [])
        self.assertEqual(self.post({"message": "Hi"}, content_type="application/json; charset=utf-8"), (200, "sent"))

    def test_refusals(self):
        self.assertEqual(self.post({"message": "Hi"}, origin="https://evil.example"), (403, "origin"))
        self.assertEqual(self.post({"message": ""}), (400, "empty"))
        self.assertEqual(self.post({"message": "Hi", "website": "x"}), (200, "sent"))
        self.assertEqual(self.sent, [], "bots are dropped quietly")
        self.post({"message": "1"}); self.post({"message": "2"})
        self.assertEqual(self.post({"message": "3"}), (429, "rate"))


if __name__ == "__main__":
    unittest.main()
