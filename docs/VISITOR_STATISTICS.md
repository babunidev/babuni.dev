# Minimal visitor statistics

**Status (2026-12-14):** Receiver installed on the server (service `babuni-statistics`, Nginx location) with Babuni's approval; Babuni approved the About notice and collection the same day. Every publishing build now uses `PUBLIC_VISITOR_STATISTICS=true`: the daily GitHub job (set in `.github/workflows/daily-publish.yml`), manual `scripts/publish-site.sh` runs, and Babuni Admin's saved build setting (switched on in its Statistics tab). The read-only report command for Babuni Admin is installed (`/usr/local/sbin/babuni-statistics-report`, one exact sudo rule for `babunideploy`). The creative wants to know whether the portfolio is visited and which projects/sections are opened, without following individuals or adding a consent banner for analytics. ChatGPT (GPT-6.2) selected the implementation details below. No deployment approval is implied.

## Measurement

| Event | Meaning |
| --- | --- |
| page | One JavaScript-enabled document load of the grid or a public project/module page |
| project | Successful small-bloom opening, or direct public project page load |
| section | Selected module when a big bloom opens |
| reader | Opening a module reader, or direct public module page load |
| about | Opening the grid About reader |

Deep links count the stages they actually open. Closing, grid motion, hover, previews of unselected neighboring modules and clicks within a reader are not tracked. A folder reader counts as its public module, not an individual document. Counts are openings, not unique visitors or sessions; reloading/reopening counts again. JavaScript-disabled browsers, privacy-signal users and blocked/failed events are absent. Bots can inflate the totals. Counts from different kinds must not be summed as visits.

## Data boundary

The browser sends only kind, project and module to the same-origin endpoint, using omitted credentials and no referrer. No persistent client state, IP-derived identifiers, cookies, fingerprinting, full URLs, precise event times, search terms or external analytics. Global Privacy Control and Do Not Track skip the request. The collector accepts only exact public identifiers from the deployed module catalog, refreshed once per minute, and atomically increments a row keyed by Stockholm calendar day, kind, project and module. Empty IDs are used for page/About. Requests are never written as event rows. The service listens only on loopback; a global in-memory rate limit bounds writes without identifying clients. Origin checks are not bot authentication. The database and its backups are private. Raw network addresses are necessarily processed for HTTP delivery; the statistics service does not retain them. Ordinary site/security logs and third-party embeds remain separate and must be audited.

## Activation (operator only; not part of static release)

A normal static rebuild includes the feature source but sends no events unless built with PUBLIC_VISITOR_STATISTICS=true. Keep that flag unset until the endpoint and privacy boundary are verified. Do not edit the existing Morkahja game or other Nginx sites. From the reviewed repository checkout on the VPS, with appropriate administrator access:

1. Verify Python 3, systemd, available loopback port 8791, read access to the current public module catalog, and the active babuni.dev HTTPS virtual host. Run `python3 -m unittest discover -s deploy/statistics -p 'test_*.py'` and normal repository CI. Review current Nginx configuration with `sudo nginx -T` locally; do not share raw logs or secrets.
2. Install the collector and unit (no additional Python packages):
   ```sh
   sudo install -d -m 0755 /opt/babuni-statistics
   sudo install -m 0644 deploy/statistics/collector.py /opt/babuni-statistics/collector.py
   sudo install -m 0644 deploy/statistics/babuni-statistics.service /etc/systemd/system/babuni-statistics.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now babuni-statistics.service
   ```
   The service uses a dynamic account and private state directory, independent of static releases.
3. Install the supplied Nginx location as a separate snippet (for example `/etc/nginx/snippets/babuni-statistics.conf`) and include it inside the existing **HTTPS** babuni.dev server block only. Preserve TLS and other site locations. Check `sudo nginx -t` before reload. Verify no IP/UA/referrer/cookie forwarding or logging at this endpoint, including upstream proxy, error, and monitoring logs. Review ordinary site access/error logs, retention and external integrations separately. The location intentionally suppresses analytics access logs and routine error logs, not unrelated security logging. Review the published notice and applicable privacy/cookie requirements before activation; no guarantee is made about consent requirements for unrelated embeds or games.
4. Smoke-test using an explicitly synthetic event on staging or a disposable database. Confirm valid POST returns 204, invalid identifiers return 400, other origins return 403, public GET returns 404, and private report counts exactly the accepted events. Check no new identifying analytics log entries. Never wipe production data to remove a test event; use a test database or document the test count.
5. After approval, run the normal Babuni.admin site-check and site-publish with PUBLIC_VISITOR_STATISTICS=true in the environment of the local admin service (restart it after changing the flag). The publish script inherits that environment for the Astro build. Keep the same setting for subsequent manual builds; a default build disables collection. Test actual page/grid/deep-link interactions, keyboard/mobile, privacy signals, no cookie transmission, no duplicate events on close/repaint, and normal website/game availability. Endpoint failure must not block navigation.
6. Rollback: rebuild with PUBLIC_VISITOR_STATISTICS unset first, then remove the proxy include and stop the service; keep the private count database unless deletion is explicitly approved. Validate Nginx before reload.

## Reading the counters

The read interface is deliberately not exposed to the internet. Via authorized SSH/admin access:

```sh
sudo python3 /opt/babuni-statistics/collector.py --db /var/lib/babuni-statistics/counts.sqlite3 report --days 1
sudo python3 /opt/babuni-statistics/collector.py --db /var/lib/babuni-statistics/counts.sqlite3 report --days 30
```

JSON includes all-time page views, daily page views (missing days are zero or unobserved), and aggregate breakdown by public project/module and event kind for the selected period. Since 2026-12-14 the Statistics tab in Babuni Admin reads the counts over SSH as `babunideploy`, running only babuni.admin's read-only `sudo -n /usr/local/sbin/babuni-statistics-report` (one exact sudo rule, no arguments). There is still no public read endpoint.

## Verification

Automated tests cover allowlisted identifiers, daily aggregation, reporting, and loopback HTTP accept/reject behavior; CI is configured to run them. Deployed 2026-12-14: the invalid-event check returned 400 through the live endpoint, the report command found the collector running, the Nginx location present and the live release sending events, and Babuni Admin showed the first real page view. No synthetic event was sent to the production database. The audit of the server's general access/error logs remains outstanding.
