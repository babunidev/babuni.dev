import contextlib
import io
import unittest

from check_public_health import check


class PublicHealthTests(unittest.TestCase):
    def run_check(self, endpoint):
        with contextlib.redirect_stdout(io.StringIO()) as output:
            result = check(endpoint)
        return result, output.getvalue()

    def test_available(self):
        def probe(path):
            return 200, b"example-release\n" if path == "/release.txt" else b"", 60
        self.assertEqual(self.run_check(probe)[0], 0)

    def test_failed_homepage(self):
        def probe(path):
            return (503, b"", 60) if path == "/" else (200, b"example-release", 60)
        result, output = self.run_check(probe)
        self.assertEqual(result, 1)
        self.assertIn("Homepage: HTTP 503", output)

    def test_invalid_marker_is_not_logged(self):
        result, output = self.run_check(lambda path: (200, b"unexpected private fixture", 60))
        self.assertEqual(result, 1)
        self.assertNotIn("unexpected private fixture", output)

    def test_certificate_expiry(self):
        result, output = self.run_check(lambda path: (200, b"example-release", 5))
        self.assertEqual(result, 1)
        self.assertIn("TLS certificate expires", output)

    def test_connection_error_details_are_not_logged(self):
        def probe(path):
            raise OSError("private fixture")
        result, output = self.run_check(probe)
        self.assertEqual(result, 1)
        self.assertNotIn("private fixture", output)
