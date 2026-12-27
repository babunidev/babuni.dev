#!/usr/bin/env python3
"""Read-only public availability and certificate check; no response data is logged."""
import http.client
import re
import ssl
import time

HOST = "www.babuni.dev"
RELEASE_ID = re.compile(rb"[A-Za-z0-9][A-Za-z0-9._-]{0,127}\n?")
TIMEOUT = 12
MIN_CERT_DAYS = 14


def probe(path, connection_factory=http.client.HTTPSConnection):
    connection = connection_factory(HOST, timeout=TIMEOUT, context=ssl.create_default_context())
    try:
        connection.connect()
        certificate = connection.sock.getpeercert()
        expires = ssl.cert_time_to_seconds(certificate["notAfter"])
        remaining_days = (expires - time.time()) / 86400
        connection.request("GET", path, headers={"User-Agent": "babuni.dev availability check", "Cache-Control": "no-cache"})
        response = connection.getresponse()
        # The release marker is deliberately tiny. No page content is recorded.
        body = response.read(130) if path == "/release.txt" else b""
        return response.status, body, remaining_days
    finally:
        connection.close()


def check(check_endpoint=probe):
    failures = []
    for path, label in (("/", "Homepage"), ("/release.txt", "Release marker")):
        try:
            status, body, days = check_endpoint(path)
            if status != 200:
                failures.append(f"{label}: HTTP {status}")
            elif path == "/release.txt" and not RELEASE_ID.fullmatch(body):
                failures.append("Release marker: unexpected format")
            elif days < MIN_CERT_DAYS:
                failures.append(f"{label}: TLS certificate expires within {MIN_CERT_DAYS} days")
            else:
                print(f"{label}: available")
        except Exception:
            # Network exceptions can include endpoint-specific data; report only
            # the failed check, never the response or raw exception.
            failures.append(f"{label}: connection or TLS verification failed")
    for failure in failures:
        print(failure)
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(check())
