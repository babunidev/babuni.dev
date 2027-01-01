# Changelog

This changelog records changes committed to the babuni.dev repository. It describes **what changed**, not the full story of how a decision developed. For the creative's first-person account, AI contributions, alternatives and experiments, read the [development journal](docs/DEVLOG.md) and [decision register](docs/DECISIONS.md).

Entries use concise, neutral technical language, grouped by **Added**, **Changed**, **Fixed**, **Removed**, or **Security** where appropriate. A committed change, passing tests, a browser observation and a deployed release are distinct levels of evidence; verification limits are stated rather than assumed. Older entries retain their original dates and context and may describe superseded states. The dated entries below form a development history, **not a single current-release checklist**.

## [Unreleased]

### Changed — Oversized portal images at the 512 × 512 standard (2027-01-01)
- ClearViewForever (1000 × 1000), Eldgrim and Tidningsrundan (900 × 900) resized to 512 × 512 with Lanczos and WebP quality 85, like the other portal images. Together about 314 KB → 163 KB, and less image memory on phones. WebP check and 273 grid tests pass.

### Changed — General descriptions of private operation (2027-01-01)
- At Babuni's request, rewrite passages that describe their own server setup as general descriptions. Dates, decisions, results and attribution are unchanged; the original details are kept in the git-ignored `docs/private/OPERATIONS.md`. Claude Code (Claude Opus 5.6).

### Security — Browser security headers prepared (2027-01-01)
- Extend the nginx template's page locations with a one-day HSTS policy for this host, a same-origin framing rule, a Permissions-Policy and a report-only Content Security Policy. Other applications on the host do not inherit them. Syntax checked with nginx 1.28 and the built site exercised in headless Chrome. Template only; the server configuration is unchanged.

### Security — Credential check for imported and generated text (2027-01-01)
- Stop an import, the content check, the build and a single-document publication when public text looks like it contains a private key, a known token format, a password assignment or an address with a password. Public logs state only that the check failed; an optional local mode names the file and the kind of match, never the text.
- Add tests with invented values assembled at run time. All current snapshots and the full build output pass.

### Security — Dependency maintenance (2027-01-01)
- Update Astro to 7.4.7, Vite to 8.3.7 and semver to 7.8.6 with only the transitive changes these need. Same prepared content, byte-identical build output before and after.
- Add a weekly, grouped Dependabot configuration for npm and GitHub Actions. It only opens pull requests; merging and publishing stay manual decisions.
- Add a CI job that fails on a critical advisory in the locked dependencies.

### Security — Private operating notes stay private (2027-01-01)
- Ignore `docs/private/` in Git and refuse it, at any depth, in the document import, the snapshot validation, image pairing and public asset generation, whatever folders or paths a project selects. Add regression tests with fictional content.
- Add an agent rule: public documents describe operation in general terms, and host-specific details move to the ignored `docs/private/OPERATIONS.md` before a passage is reworded.

### Fixed — Smoother grid dragging (2027-01-01)
- A drag now crosses its 9-pixel threshold once. Before, every pointer move after the threshold repeated a hit test (`elementFromPoint`) and the drag setup; the bloom-card part came in 2026-11-14.
- `updateField` uses the viewport size kept by the ResizeObserver instead of reading the live rectangle, which forced a layout on every drag frame.
- `syncProjects` writes `aria-hidden` and `tabIndex` only when they change.
- Checks: 263 grid tests pass; a headless-Chrome drag and a tap behave as before. In a phone-like headless run, time spent in hit testing fell from about 1.2–1.4 s to 0.1–0.25 s per drag. Frame times could not be compared reliably because the machine was under heavy load from other tests.

### Changed — Azeroth Moments is now Babuni.publisher (2027-01-01)
- Rename the project, rewrite its summary and topics, and read its documents from `babunidev/Babuni.publisher`. The project ID `azeroth-moments` is unchanged, so existing links keep working. The Babuni Gaming text refers to the new name.
- Import the rewritten Babuni.publisher README, so its overview explains installation and use for anyone.

### Changed — BabuniVibez page: only real quotations (2027-01-01)
- `babunivibez` overview module and preview describe the quotation-only library (D017): one real quotation a day with its source, growing toward 1,000, AI translations marked. Overview source pinned to BabuniVibez commit 436bede. Content check, grid tests and build run before publication.

### Security — Public availability monitoring (2026-12-27)
- Add read-only scheduled HTTPS checks for homepage availability, release marker format and certificate expiry, with generic failure reporting and offline unit tests. No credentials, administrative endpoint or production mutation is used.

### Security — Release recovery safeguards (2026-12-27)
- Use a shared, locked compare-and-switch operation for full and document releases, stage from a fixed previous release, and verify both public release identity and homepage response. Apply conditional rollback on failed verification without replacing a newer release. Add isolated recovery fixtures and check generated targeted document output for configured credentials. No live deployment performed.

### Security — Public documentation editorial review (2026-12-27)
- Rewrite sensitive operational passages in the portfolio documentation while retaining the historical entries, technical decisions, authorship and verification status. Add a repository guideline to preserve public documentation through editorial security corrections. Documentation only; not a change to the running services.

### Security — Public documentation boundaries (2026-12-27)
- Enforce selected document paths during snapshot validation and local public asset generation; reject linked and non-regular local publication sources. Add regression tests and repository-local security guidance for development agents. Existing approved content remains unchanged; CI verification pending.

### Security — Public build credential check (2026-12-27)
- Check generated site files against configured server-side credential values after each standard build, including CI and the existing publication script. Fail without exposing a matched value or filename. Add regression tests using fictional values; no production credential was inspected directly.

### Security — Public endpoint resilience (2026-12-27)
- Harden request validation, concurrent contact delivery and resource bounds; close statistics database connections deterministically. Add regression tests for concurrent limits and malformed requests.
- Repository changes only; installed service versions are unchanged until an authorized service update. CI verification pending.

### Security — Build and release verification (2026-12-27)
- Pin checkout and Node setup actions to reviewed immutable revisions and disable persistent checkout credentials. Include contact-service tests and publishing-script syntax verification in CI.
- Require the reusable secret scan before scheduled publication; restrict the existing publishing job to main. Build a fixed commit and reject an automatically published revision that differs from the checked revision. Manual publishing remains supported; no deployment run initiated.

### Security — Repository secret scanning (2026-12-27)
- Add a dedicated, read-only GitHub Actions check for potential secrets in the fetched Git history and working tree, using a checksum-verified scanner release. Public logs report only success or failure; no findings or scan artifacts are published.
- Ignore local security work documents and scanner reports. This does not remove any previously tracked content or rotate credentials. Initial CI verification pending; no deployment performed.

### Removed — BrowserGames.cc backlink (2026-12-15)
- Remove the Vote4Us link and verification comment from the Morkahja play reader; retain the BrowserMMORPG button and newsletter.

### Fixed — Documentation: only Babuni's ideas on the roadmap (2026-12-14)
- BABUNI.DEV is always the centre tile; DECISIONS, ROADMAP, the discovery roadmap, DESIGN and the journal no longer call this open (the "open" wording came from ChatGPT's planning text).
- Removed "project status markers" from ROADMAP and the discovery roadmap, and from the journal: it was ChatGPT's suggestion, not Babuni's idea.

### Changed — Privacy section in About (2026-12-14)
- "Website statistics" in About became "Privacy": the counter, the server's standard access log (IP address, time, page, browser; deleted after 14 days), YouTube embeds loading when they appear, newsletter sign-ups and the games' own policies, in two short paragraphs. No server change.

### Changed — Documentation for the contact form and statistics (2026-12-14)
- `docs/DEVLOG.md` (journal entry "Write to me, and the first count"), `docs/DECISIONS.md` (contact delivery and switching statistics on), `docs/ROADMAP.md` and `docs/PORTFOLIO_DISCOVERY_ROADMAP.md` (status; privacy audit still open), `docs/DESIGN.md` (form), `docs/CONTENT.md` (keep the "Write to me" heading), `docs/VISITOR_STATISTICS.md` (admin reading, live verification) and `README.md`.

### Changed — Visitor statistics switched on (2026-12-14)
- Babuni approved the About notice and collection. The daily publish job now builds with `PUBLIC_VISITOR_STATISTICS=true`, so a scheduled rebuild no longer turns counting off; manual publishes use the same setting. Babuni Admin's read-only report command is installed on the server.

### Added — Contact form in About (2026-12-14)
- New "Write to me" section in About with a message field, an optional reply address and a hidden spam trap (`src/scripts/contact-form.ts`). Success is shown only after the server confirms delivery; a failed delivery keeps the text. `PUBLIC_CONTACT_FORM=false` builds without the section.
- New delivery service `deploy/contact/` (Python standard library, systemd unit, Nginx location): validates origin, size and reply address, limits delivery rates in memory and sends through authenticated SMTP. Messages, addresses and request logs are not stored; credentials remain in protected server-side configuration. 9 unit tests.
- Installed on the server together with the statistics receiver and the 404 Nginx line (sudo step approved by Babuni). Verified live: missing pages return the in-style 404, other origins are refused (403), and a test message was accepted for delivery (200). Statistics counting stays off in the build until the privacy check.

### Changed — Documentation for the discovery features (2026-12-14)
- `docs/DEVLOG.md` (journal entry), `docs/DECISIONS.md` (how the roadmap was built, AI choices awaiting confirmation), `docs/ROADMAP.md` and `docs/PORTFOLIO_DISCOVERY_ROADMAP.md` (status per item), `docs/DESIGN.md` (search, share and RSS buttons, missing page, previews), `docs/CONTENT.md` (what search, feeds and previews draw on, and that only dated headings reach RSS), `README.md`. Written from the day's inbox notes. Claude Code (Claude Opus 5.5).

### Added — Share links with real previews (2026-12-14)
- Share buttons now copy `/s/<project>/`, `/s/<project>/<module>/` or `/s/<project>/<module>/read/` (`?doc=` for a folder document). These static pages carry their own Open Graph/Twitter title, description and image, then open the same step in the living grid; previously every shared link previewed as the homepage. Old `#project=…` links still work. Roadmap item 7.
- New share button on a project's tile while its small bloom is open.
- Preview cards: one 1200×630 JPEG per project, drawn at build time from the engraved tile, its pastel colour and portal artwork (`src/lib/server/share-preview.ts`).
- Grid links can name the big bloom's leading card (`&card=`), and Back/Forward entries keep it.
- Verification: `npm run test:grid` (257 passed), type check, `npm run build` (27 previews, 639 share pages, 4.3 MB); headless Chrome on the built site: all three link kinds land on the right step without an extra history entry. Previews in real messengers not yet checked. Claude Code (Claude Opus 5.5).

### Added — Search across everything the projects publish (2026-12-14)
- A magnifier button in the header opens a search panel over all published project text: module previews, journals, changelogs and every document in folder readers. Results show the project's portal, the module or document, the section heading and an excerpt with the matches marked; choosing one opens that reader (and document) in the living grid. Roadmap item 2.
- Build: one search shard per project at `/search-index/<id>.json` (`src/lib/server/search-index.ts`, `src/pages/search-index/[project].json.ts`); loaded only when search opens. Browser: `src/lib/site-search.ts`, `src/scripts/site-search.ts`. Queries stay in the browser.
- The missing page (`404.html`) gets a search form; `/?q=…` opens the panel with that query. Help text mentions search.
- Verification: `tests/site-search.test.mjs` (4 tests), `npm run test:grid` (257 passed), type check, `npm run build`; headless Chrome on the dev server (desktop and phone width): results, highlighting, opening a result's reader, `?q=`. Claude Code (Claude Opus 5.5).

### Added — In-style missing page (2026-12-14)
- `src/pages/404.astro` builds `dist/404.html`: an engraved stone tile with a dimmed BABUNI.DEV portal and "404", the requested path, and a link back to the living grid; `noindex`, absolute links. Roadmap item 5.
- `deploy/nginx-babuni.dev.conf`: `error_page 404 /404.html` inside `location /` only (game paths keep their own handling) and an `internal` `/404.html`. **Not active yet:** the live Nginx config needs this change and a reload by an administrator; until then missing pages still show Nginx's plain 404 (the status is a real 404 either way).
- Verification: `npm run build`; dev server returns 404 for a missing path; page viewed in headless Chrome at 1440×900 and 390×844. Claude Code (Claude Opus 5.5).

### Added — RSS feeds for journals and changelogs (2026-12-14)
- `/rss.xml` with the newest 60 dated journal and changelog entries of all projects, and `/projects/<id>/rss.xml` for each of the 24 projects with dated entries (`src/lib/feeds.ts`, `src/lib/server/project-feeds.ts`, `src/pages/rss.xml.ts`, `src/pages/projects/[project]/rss.xml.ts`). Undated entries are left out; a changelog entry yields to a journal entry of the same project and day.
- Feed autodiscovery links on every page (`SeoHead.astro`), an RSS button in journal and changelog readers (`module-detail.ts`, `grid.ts`), and a "Follow by RSS" paragraph in About. Roadmap item 6.
- Verification: `tests/feeds.test.mjs` (4 tests), `npm run test:grid` (253 passed), `npm run build` (public page check passed), `xmllint` on all generated feeds; RSS button and feed (200, `application/rss+xml`) checked in headless Chrome on the dev server. Claude Code (Claude Opus 5.5).

### Added — Browser Back/Forward through the living grid (2026-12-14)
- `src/lib/grid-history.ts` (new) and `src/scripts/grid.ts`: one history entry per settled step. Back goes reader → big bloom → small bloom → grid → previous page; Forward reopens the recorded steps. The address bar shows the step's shareable link. Closing inside the site steps back instead of adding entries; a shared link replaces its arrival entry, so one Back leaves. Panning, shifts and hover add nothing. `GridDeepLink` gains an internal `card` for the big bloom's leading card. Roadmap item 8; details in `docs/ARCHITECTURE.md`.
- Verification: `tests/grid-history.test.mjs` (7 tests), `npm run test:grid` (249 passed), type check; a 14-step headless-Chrome walkthrough on the dev server passed (Back ×3, Forward ×3, Escape, About, shared-link arrival). Not yet tested on a phone. Claude Code (Claude Opus 5.5).

### Changed — Recently updated projects start nearest the centre (2026-12-14)
- `src/lib/grid-projects.ts`: the random once-per-load shuffle is replaced by `orderProjectsForGrid`. BABUNI.DEV keeps the centre; the other projects follow the existing `projectsByActivity` order (newest verified public branch-head commit first, undated in catalog order), so they spiral outward from newest to oldest. Shifts, recycling and project IDs are unchanged; nothing waits for the network. Roadmap item 1 of [the portfolio discovery roadmap](docs/PORTFOLIO_DISCOVERY_ROADMAP.md).
- Verification: `npm run test:grid` (242 passed), `npm run build` (335 pages); built site viewed in headless Chrome at 1440×900. Claude Code (Claude Opus 5.5).

### Added — Aggregate visitor statistics (2026-12-14)
- Add first-party daily page, project, section, reader and About counters, an isolated SQLite collector, private JSON reporting, deployment templates and collector tests. Events contain only fixed public content identifiers; no individual event records or analytics cookies. Events are disabled by default; enable with PUBLIC_VISITOR_STATISTICS=true after server setup. Production activation and privacy/logging audit remain pending.

### Changed — Morkahja Play button (2026-12-14)
- Enlarge the game link in the Play reader and use a red-and-gold cut-corner frame inspired by the game's WordButton. Preserve its destination, voting links and newsletter.

- Record Babuni's visual approval of the Play Morkahja voting and newsletter layout (documentation only).

### Added — Newsletter on Play Morkahja (2026-12-13)
- Display the existing Follow the journey subscription form below the voting links, reusing the cached project module and sandboxed signup renderer.

### Changed — BrowserMMORPG voting button (2026-12-13)
- Give the BrowserMMORPG link its own purple, rounded style; preserve the BrowserGames.cc button and both destinations.

### Added — BrowserMMORPG voting link (2026-12-13)
- Add a direct BrowserMMORPG voting button alongside the existing BrowserGames.cc button in the Play Morkahja reader, without external scripts.

### Added — Morkahja directory backlink (2026-12-13)
- Add the BrowserGames.cc Vote4Us button below the play link in the public Play Morkahja reader only; no game interface changes or third-party scripts.

### Added — Documentation inbox and session-start reminder (2026-12-04)
- `docs/INBOX.md`: raw, tagged notes captured at every step, processed into the journal, decisions, roadmap and other documents once per feature or day. Later the same day the inbox became local only: listed in `.gitignore` and removed from the repository.
- `AGENTS.md`: new section "Capture now, write up later"; the documentation workflow in `docs/DOCUMENTATION.md` and its document table now include the inbox.
- Outside the repository: a global Claude Code start-up hook (`~/.claude/hooks/doc-inbox-check.sh`, registered in `~/.claude/settings.json`) reports inbox notes from earlier days and a recent commit day without a DEVLOG entry, in every project.
- Verification: the hook script tested on a throwaway repository (pending notes, missing journal day, example block ignored, silent when clean) and run against babuni.dev and MorkahjaWebApp (silent). Claude Code (Claude Opus 5.5).

### Changed — BabuniVibez page: reminders, sharing, six languages (2026-12-03)
- `babunivibez` overview, installation and privacy modules updated for the live app: 1,000 texts in six languages, the optional daily reminder in the installed app, sharing with a link, and the reminder's server-side data (push address, time, time zone, last-sent date; never birthday or message). Sources and resource links pinned to BabuniVibez commit 2b9f450.
- Verification: `npm run content:check`, `npm run test:grid` (242 passed), `npm run build` (335 pages); new privacy text present in the built output. Claude Code (Claude Opus 5.5).

### Added — BabuniVibez portal artwork (2026-12-02)
- `public/portal-content/BabuniVibez.webp` (512×512, lossless WebP, 810 bytes) made from the BabuniVibez app icon's sun rosette, assigned as `portalArtwork` for `babunivibez`, so the tile no longer shows an empty portal.
- Verification: `npm run content:check`, `npm run test:grid` (242 passed), `npm run build` (335 pages); tile viewed in the locally served build in desktop Chrome. Claude Code (Claude Opus 5.5).

### Added — BabuniVibez is linked and published (2026-12-02)
- BabuniVibez project page now opens the live app: a `play` resources module with **Open / install BabuniVibez** linking to https://vibez.babuni.dev/.
- Overview, installation and privacy modules updated from "not yet available" to the live first beta; sources pinned to BabuniVibez commit 2e3baa0.
- Pastel tile colour for `babunivibez` (olive grove in morning sun).
- Verification: `npm run content:check`, `npm run test:grid` (242 passed), `npm run build` (335 pages, public page check passed); local desktop Chrome view of `/projects/babunivibez/`. Claude Code (Claude Opus 5.5).

### Changed — Placeholder tiles in pastel too (2026-12-02)
- The three empty filler tiles now have quiet natural pastel grounds as well (pebble, lichen, birch bark; `placeholderTileColors` in `src/lib/project-tile-colors.ts`), chosen by their neutral variant, with the same stone shading as project tiles and a darkened engraved symbol. Their dark-stone overrides in `src/pages/index.astro` are removed.
- Verification: `npm run test:grid` (242 passed), `npm run build`, headless-Chrome capture at 1440 px. Claude Code (Claude Opus 5.5).

### Changed — A natural pastel colour for each project tile (2026-12-02)
- Every project tile now has its own ground colour instead of the shared dark stone: 26 soft nature tones (moss, fern, glacier, heather, amber, wheat, slate …) chosen per project in the new `src/lib/project-tile-colors.ts`, keyed by stable project ID; a project without a chosen colour gets a stable hue from its ID. `src/scripts/grid.ts` sets `--tile-color` on each tile; the face mixes the stone shading (lighter centre, darker edge, inset rims) into that colour with `color-mix()` in `src/pages/index.astro`.
- For the lighter faces the engraved title is now dark brown with a light edge, the frame line, diamond markers and the *Recently updated* label are darkened. Empty placeholder tiles keep the dark stone. Portals, artwork, geometry and all timings are unchanged.
- Verification: `npm run test:grid` (242 passed), `npm run build`, headless-Chrome captures at 1440 and 390 px. Claude Code (Claude Opus 5.5).

### Added — BabuniVibez landing-page preparation (2026-12-02)
- Added `babunivibez` project identity, nine topic hints and four curated reader modules: overview, installation, privacy and source links. No live install link until the separate PWA origin is available; portal artwork not assigned yet.
- Public repository is identified but automatic snapshot import is pending: the large shared snapshot archive could not be transferred. Existing snapshots remain unchanged.
- Prepared on a separate branch because `main` is automatically published daily. No Astro build, browser test, production merge or deployment verified.

### Added — Tidningsrundan screenshots (2026-12-01)
- 33 of the 71 Tidningsrundan development screenshots (25 November – 1 December 2026, simulated drives) on the server media folder, listed in `src/content/server-media.json`; near-duplicates left out. A *Screenshots* gallery with 16 of them, and all 33 in five entries of the project journal (imported again from the project folder).
- By Babuni's decision the street maps are unedited; the start point's name (eight images) and a neighbouring round named after a private person (one image) are blurred in the published copies. Originals unchanged.
- Verification: `npm run content:check`, `npm run test:grid` (242 passed) and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Changed — Tidningsrundan: the full document set (2026-12-01)
- Tidningsrundan now has the same ten standard modules as the repository-backed projects (Overview, Concept, Development journal, Changelog, Architecture, Design, Decisions, Human–AI collaboration, Roadmap, Content), replacing the five hand-written ones. They are imported from the documents in the private project folder, which Claude Code (Claude Opus 5.5) wrote on Babuni's request the same day.
- Added `scripts/import-private-docs.mjs`: reads only the standard documents of a listed documentation-only project from a local folder, prepares them like imported repository documents, points links between them to their module pages, keeps other links as text only, and writes text modules into `src/content/project-modules.json`. Non-text modules stay. Added `tests/private-docs.test.mjs` (fictional fixtures).
- Verification: `npm run content:check`, `npm run test:grid` (242 passed) and `npm run build` (328 pages) passed; the project, architecture and decisions pages were checked in headless Chrome.

### Added — Tidningsrundan portal artwork (2026-12-01)
- `public/portal-content/Tidningsrundan.webp` (900×900, 51 KB), assigned in `src/lib/demo-projects.ts`: a winter night road with a car, a magazine flying into a mailbox row on the driver's left and a left-turn navigation badge. Drawn by Claude Code (Claude Opus 5.5) as SVG at Babuni's request, not human-supplied art; the SVG original is in `portal-artwork-originals/` outside the repository. No project map, photo or data was used.
- Verification: `npm run test:grid` (239 passed) and `npm run build` passed; the project page was checked in headless Chrome.

### Added — Tidningsrundan, a documentation-only project (2026-12-01)
- New project `tidningsrundan` (26 projects): five curated text modules in `src/content/project-modules.json` — Overview, How the route is made, The app, Development journal and Roadmap — written from the private project's README and working notes. No repository link, source module or code; `project-repositories.json` records it as `needs-repository` with a documentation-only note. Nine topic keywords in `src/lib/project-topics.ts`. No portal artwork yet.
- Left out on purpose: route data, mailbox positions, maps and the names of private people.

### Fixed — CI and daily publish with screenshots outside Git (2026-12-01)
- `tests/project-modules.test.mjs` required every gallery image to exist under `public/`; since screenshots moved to server media on 2026-11-25 they are not in a checkout, so `Test and build` and every `Daily publish` run from 2026-11-25 to 2026-12-01 failed and nothing was published. `/screenshots/` images now count as present when `src/content/server-media.json` lists them, as `npm run content:check` already did.
- Verification: in a fresh clone without `public/screenshots/`, `npm run test:grid` (239 passed) and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Fixed — Project pages without portal artwork (2026-12-01)
- `src/pages/projects/[project]/index.astro` showed a broken image and put `…/undefined` into the structured data for a project without `portalArtwork`; both are now left out in that case.
- Verification: `npm run content:check`, `npm run test:grid` (239 passed) and `npm run build` (323 pages) passed; the project page and journal page were checked in headless Chrome. Claude Code (Claude Opus 5.5).

### Added — BABUNI.DEV screenshots (2026-11-25)
- 171 BABUNI.DEV screenshots from 13–25 November 2026 on the server media folder. 47 of them were added to the *Visual history* gallery (now 115 images), to 14 entries of `docs/DEVLOG.md` and to a new dated section of `docs/VISUAL_DOCUMENTATION.md`.
- With this, every screenshot folder except Analubia (on hold) is published: 1,695 files (81 MB) listed in `src/content/server-media.json`.
- Verification: `npm run content:check`, `npm run test:grid` and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Added — Babuni Admin screenshots (2026-11-25)
- 37 Babuni Admin screenshots on the server media folder (sample projects, players and commits); the connection page from 10 November, which shows server, database and credential-storage details, was left out. A *Screenshots* gallery with 13, and 24 in eleven journal entries (snapshot `d1d4298`).
- Verification: `npm run content:check`, `npm run test:grid` and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Added — Rocket Game 42 and Eldgrim screenshots (2026-11-25)
- Rocket Game 42: 13 screenshots on the server media folder (mock scores), a *Screenshots* gallery with 10 and the same 10 in two journal entries (snapshot `7fa6107`).
- Eldgrim: 12 hearth-board screenshots (sample quests and members), a *Screenshots* gallery with all 12 and the same in five journal entries (snapshot `6be8a89`, which also brings in Eldgrim documents Babuni changed since `1c448f9`).
- Verification: `npm run content:check`, `npm run test:grid` (239 passed) and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Added — Morkahja screenshots (2026-11-25)
- 568 Morkahja development screenshots (12–24 November 2026) on the server media folder, 55 MB from 584 MB of originals, listed in `src/content/server-media.json`. Left out after review: two QR codes and three Soul Link QR screens (they encode addresses or invite links), a browser warning showing a local network address, and one blank capture.
- `morkahja-rpg` has a new *Screenshots* gallery with 20 captioned images. The Morkahja journal (snapshot `1c02390`) shows 124 of them in 45 entries; the snapshot also brings in the Morkahja documents Babuni changed since `a05846a`.
- `npm run screenshots:import` takes `--skip name,name` and skips empty source files with a warning.
- Verification: `npm run content:check`, `npm run test:grid` (239 passed) and `npm run build` passed; upload checked by checksum for all 1,229 listed files. Claude Code (Claude Opus 5.5).

### Changed — Screenshots moved out of Git into the server's media folder (2026-11-25)
- Babuni decided that Git holds no screenshots. The 13 Button Game screenshots (with thumbnails) and the 67 verification captures from `public/media/babuni-dev/images/` (66 in `verification/`, plus `small-bloom.webp`) moved to `public/screenshots/<project-id>/…`, which Git ignores, and to shared server media storage served at `/screenshots/`. The verification captures were moved byte for byte.
- `src/content/server-media.json` lists all 93 files with size and SHA-256; `scripts/server-media.mjs update` refreshes it. `npm run content:check` now requires every `/screenshots/` image in a module to be listed there.
- `scripts/publish-screenshots.sh` uploads new files (never overwriting or deleting), compares every listed checksum with the server and checks one file over HTTPS. `npm run screenshots:import` now writes to `public/screenshots/` and updates the manifest.
- `scripts/publish-site.sh` gives every release a `screenshots` link to the shared media directory and excludes that directory from release comparison and deletion, so nginx serves the media folder with no configuration change and no administrator step. The link was also added to the live release.
- The reader's thumbnails, gallery paths, `docs/VISUAL_DOCUMENTATION.md`, `docs/MODULE_AUTHORING.md`, `AGENTS.md`, `docs/DECISIONS.md` and `docs/SCREENSHOT_PUBLISHING_PLAN.md` use the new paths. The ButtonGame journal links the new addresses (snapshot `de10e9e`).
- Verification: upload of 93 files, all checksums matching on the server; over HTTPS a screenshot and a thumbnail returned 200 `image/webp` and a missing name 404; `npm run content:check`, `npm run test:grid` and `npm run build` passed. Claude Code (Claude Opus 5.5).

### Added — Development screenshots in galleries and journals (2026-11-25)
- `scripts/import-screenshots.mjs` (`npm run screenshots:import -- <source-folder> <project-id>`): turns dated PNG screenshots into WebP quality 85 at most 1600 px plus a 480 px thumbnail, under `public/media/<project-id>/screenshots/<date>/` and `…/thumbs/`. Pure-white rows at the bottom edge (a captured page shorter than the browser window) are cropped; nothing else is edited. Existing files are never overwritten.
- Reader: a Markdown image whose URL is a published screenshot (`https://www.babuni.dev/media/<id>/screenshots/<date>/<name>.webp` or the same path without the host) shows as a small thumbnail button; a paragraph of only such images becomes a wrapping row. Activating a thumbnail opens the full image with its alt text in a dialog above the reader (`src/scripts/image-lightbox.ts`); a click anywhere, Escape or Close returns focus to the thumbnail with the reader still open. Every other image stays a link, and previews never load images.
- Excerpts skip paragraphs that contain only images, so bloom previews do not run alt texts together.
- Button Game: the empty `images` gallery is now *Screenshots*, with nine captioned screenshots from 13 November 2026 (13 published, 283 KB in total, from 2.9 MB of originals). The ButtonGame journal (snapshot `312e425`) shows ten of them in its two 13 November entries.
- `docs/SCREENSHOT_PUBLISHING_PLAN.md`: where screenshots live, their format, and the order and status per project.
- Verification: `npm run content:check`, `npm run test:grid` (238 passed) and `npm run build` passed. In a Playwright Chromium check at 1400×900 and 390×844, the Button Game journal showed 10 thumbnails, the lightbox opened the full image, and Escape or a click outside closed only the lightbox with focus back on the thumbnail; the gallery showed 9 figures. Not yet checked on a physical phone. Claude Code (Claude Opus 5.5).

### Added — Daily publish job (2026-11-25)
- `.github/workflows/daily-publish.yml` runs every day at 04:17 UTC (and on demand): it installs locked dependencies, runs `npm run test:grid`, then `scripts/publish-site.sh --apply`, which rebuilds `origin/main` with fresh repository activity and publishes only if the result differs from the live site (timestamp-only activity changes keep the live bundle). The Projects menu order and the "Recently updated" badges therefore follow the latest commits within a day.
- `scripts/publish-site.sh` supports a separate deployment identity for unattended publication instead of the interactive SSH agent. The job obtains its credential from protected GitHub storage, verifies the server's pinned ED25519 host identity and removes temporary credential material afterwards. The automated identity is separate from Babuni's own deployment identity.
- Verification: `bash -n` and a YAML parse passed; a local dry run of the changed script (agent path) passed. The job itself has not run yet: it needs the new key on the server and as a repository secret. Claude Code (Claude Opus 5.5).

### Changed — Reader text in section cards (2026-11-25)
- Every reader (About, text modules and repository documents) now shows its text as a column of cards: one card per main section, with the section heading on top, underlined. `renderDocument` splits at the document's main heading level; a lone title heading stays in the first card with its introduction. Small- and big-bloom previews are unchanged. The About link cards sit inside their section card, slightly lighter.
- Verification: `npm run test:grid` (233 passed after rebasing onto the sign-up changes, including a new sectioning test) and `npm run build` passed; checked in headless Chrome against `astro preview` at 1366 px and 390 px in About (5 cards), the BABUNI.DEV changelog (115) and architecture (141): no sideways scrolling, no page errors. Not tested on a physical phone. Claude Code (Claude Opus 5.5).

### Changed — Sign-up form shown directly in the big bloom (2026-11-25)
- Morkahja's **Follow the journey** big-bloom card is now only the EmailOctopus form, with no title, text, button or Read more. The small bloom still shows the title and preview, and its Read more opens the big bloom on the form. The reader's **Show sign-up form** button is gone; the reader, no longer reached from the card, shows the form directly.
- The form fills the card inside its border and is scaled to fit where the card is smaller than 440 px (factor 0.88 at 800 px viewport width, 0.68 at 390 px), so nothing scrolls inside it.
- While the sign-up card is the selected, central card, the project tile that normally covers its lower-left quarter is hidden (`.is-big-bloom-form`) and leaves the keyboard order; the card's round project icon still leads back to the small bloom. A tap on the card no longer opens a reader, and share links to the card open the big bloom without a reader.
- A visually hidden “Go to the sign-up form” button is the card's keyboard stop; Enter moves focus into the form.
- The frame now loads when the big bloom opens, not after a press: opening Morkahja's big bloom contacts EmailOctopus and Google reCAPTCHA.
- Verification: `npm run test:grid` (232 passed) and `npm run build` passed. Headless Chrome against `astro preview` at 1280, 800 and 390 px: the small-bloom card's Read more and the share link both open the big bloom on the form with no reader; the tile is hidden and the form's lower-left quarter is reachable; the whole form is visible without inner scrolling; a tap on the card's edge opens nothing; Enter on the keyboard stop focuses the form; the project icon returns to the small bloom with the tile visible again; no console errors. No address was submitted. Not tested on a real phone or in Safari. Claude Code (Claude Opus 5.5).

### Fixed — CurseForge profile link (2026-11-25)
- The CurseForge links on the About page and in Babuni Gaming's **Watch and follow** module pointed to `members/babunigaming`; they now open `https://www.curseforge.com/members/babunidev/projects`, the profile that owns the published addons (RoarForever, FlourishForever, SocialForever, ClearViewForever, Favorcraft, ResistForever), checked in Chrome. Link titles now read "CurseForge — Babunidev". Claude Code (Claude Opus 5.5).

### Added — Morkahja sign-up module (2026-11-25)
- New module kind `signup`: a text card in both blooms and, in the reader, a disclosure line and a **Show sign-up form** button. The press replaces the button with a sandboxed frame of a hosted sign-up page and moves focus into it. Rendering lives in `src/scripts/module-signup.ts`.
- Morkahja has a new `follow` module, **Follow the journey**, framing the EmailOctopus page `https://morkahja.eo.page/join`. Morkahja now has 13 populated modules.
- `safeSignupUrl` in `src/lib/project-modules.ts` accepts only `https://<account>.eo.page/<slug>` with no credentials, port, query or fragment. It is applied by `moduleHasContent`, `npm run content:check` and again by the renderer. The module loader and `npm run content:template` accept the new kind.
- The frame is 600 px high, with `sandbox="allow-forms allow-scripts allow-same-origin allow-storage-access-by-user-activation"` and `referrerpolicy="strict-origin-when-cross-origin"`.
- Verification: `npm run content:check`, `npm run test:grid` (230 passed) and `npm run build` passed. Headless Chrome against `astro preview` at 1280 and 390 px: no request to `eo.page`, `recaptcha.net` or `gstatic.com` before the press; afterwards the whole form shows with no sideways scrolling and no console errors; Escape closes the reader while focus is outside the frame; Tab leads from the frame to the project icon, which closes the reader; reopening shows the button again with no frame; mouse-wheel scrolling over the frame scrolls the reader. No address was submitted. Touch scrolling, Safari and a real phone were not tested. Claude Code (Claude Opus 5.5).

### Changed — Reader closing leaves non-video frames alone (2026-11-25)
- `stopPlayers` moved to `src/scripts/module-preview.ts` and now resets only frames marked `data-player="video"`, so a sign-up form is not swapped for a video player while the reader closes. Claude Code (Claude Opus 5.5).

### Security — Sign-up without a third-party script (2026-11-25)
- The sign-up uses an isolated cross-origin frame, never EmailOctopus's script embed, to avoid unnecessary cross-application browser security risks. No script on babuni.dev handles the visitor's address. The existing header configuration was unchanged; future Content Security Policy changes must preserve the approved frame integration. Claude Code (Claude Opus 5.5).

### Changed — Projects menu sorted by latest update; About links as cards (2026-11-25)
- The **Projects** menu is one list, most recently updated project first, instead of the category groups. Order comes from each connected repository's newest branch-head commit (`src/generated/project-activity.json`, refreshed by `activity:sync` on every production build); projects without a connected repository follow in catalog order. Each entry shows how long ago it was updated ("today", "3 days ago"). Search filters the same ordered list. `src/lib/project-groups.ts` and `groupedProjects` are removed.
- The About page's **Elsewhere** links are cards: a 72 px picture on the left, the link as title and the description under it; the whole card is the link. Pictures are 192 px WebP thumbnails in `public/about-links/`, made from Babuni's portal artwork, plus the babuni.musik channel picture for the two music links. The Markdown reader renders a card only for a paragraph that starts with an image from `/about-links/` followed by a bold link; other images stay links.
- The About portrait now comes before the heading "The person behind the projects".
### Fixed — Morkahja link on the About page (2026-11-25)
- The Morkahja link pointed to `arcanitebrothers.com`, which no longer answers. It now opens the game's new home, `https://www.babuni.dev/Morkahja/`.
- Verification: `npm run test:grid` (222 passed, including new card and menu-order tests) and `npm run build` (activity sync, content check, 311 public URLs) passed; checked in headless Chrome against `astro preview` at 1366 px and 390 px: menu order newest first, nine cards with the right links, portrait above the heading, no sideways scrolling. Not tested on a physical phone. Claude Code (Claude Opus 5.5).

### Added — Eldgrim addon download module (2026-11-23)
- Eldgrim has a new `addon-download` resources module, **Addon download**, linking the install zip `https://github.com/babunidev/eldgrim/raw/main/addon/downloads/Eldgrim.zip` and the addon README. The zip lives in the Eldgrim repository, holds only the `Eldgrim` folder the game loads and is rebuilt there with every addon change, so the link always gives the latest version.
- Verification: `npm run content:check`, `npm run test:grid` (220 passed) and the production build passed; the generated Eldgrim module data contains the link; the raw URL returned the committed zip byte for byte. Claude Code (Claude Opus 5.5).

### Added — Play Rocket Game 42 module with shareable QR code (2026-11-21)
- Rocket Game 42 has a new `play-live` resources module, **Play Rocket Game 42**, whose button opens the live game at `https://babuni.dev/Rocketgame42/` (touch controls, global top-100 high score list).
- Its QR code (`public/media/rocket-game-42/images/rocketgame42-qr.webp`, lossless 410 × 410) encodes the deep link `https://www.babuni.dev/#project=rocket-game-42&read=play-live`, so scanning it opens this module in the reader with the Play button. Unlike Button Game's QR, it leads to the website module rather than straight to the game; clicking the QR image still opens the game. Caption: “Scan to open this page on your phone, then tap Play. Touch controls and one global top-100 high score list.” The SVG source is kept in the Rocketgame42 repository (`assets/qr/`).
- Verification: `npm run content:check`, `npm run test:grid` (220 passed) and `npx astro build` passed; the QR image was decoded back to the deep link; the deep link was opened in headless Chrome against `astro preview` at phone (390 px) and desktop (1280 px) size: the reader opens on the module, the button and QR link to the game, no sideways scrolling, no errors. `/projects/rocket-game-42/play-live/` renders too. Not scanned with a real phone. Claude Code (Claude Opus 5.5).

### Changed — Grimnir renamed to Brunti Audiobook (2026-11-20)
- The project formerly shown as Grimnir is now **Brunti Audiobook**, and its source is the renamed `babunidev/Brunti-audiobook` repository (formerly `audiobookGrimnir`); the snapshot moved to the new key. Stable ID `grimnir`, artwork, modules and menu place are unchanged, so existing `#project=grimnir` and `/projects/grimnir/` links keep working. The summary no longer repeats the name.
- Verification: `npm run content:check`, `npm run test:grid` and `npm run build`; checked in headless Chrome. Claude Code (Claude Opus 5.5).

### Fixed — Grimnir listen link (2026-11-20)
- The Grimnir Listen module now links Babuni's Indikin.online page (`https://indikin.online/share/storymaker/babuni?v=5.0`) instead of the direct episode link, which did not work for Babuni. Module title: **Listen on Indikin.online**. The Grimnir repository snapshot is refreshed to the matching README. Claude Code (Claude Opus 5.5).

### Changed — Grimnir portal artwork (2026-11-20)
- Grimnir's portal shows `public/portal-content/GrimnirBrunti.webp`, made from the image Babuni supplied: a 700 × 700 crop of the 878 × 886 screenshot (leaving out the pointer in its top-left corner and the frame panel on its right), scaled to 512 × 512 and encoded as WebP. The previous `Grimnir.webp` is kept, unassigned.
- Verification: `npm run content:check`, `npm run test:grid` and `npm run build` passed; checked in headless Chrome. Claude Code (Claude Opus 5.5).

### Added — Grimnir audiobook connected; Chapter One listen link (2026-11-20)
- The `grimnir` project is connected to the public `babunidev/audiobookGrimnir` repository at commit `0822cc6d` (previously `needs-confirmation`). Eight documents are imported: README, Concept, Development journal, Changelog, Decisions, Human–AI collaboration, Roadmap and Content.
- New first module **Listen to Chapter One** (resources) links the first published audiobook episode, *Chapter One — Skyland Morning*, on Indikin.online.
- Grimnir's summary and keywords now describe the audiobook *Brunti* instead of general cultural material. Stable ID, name, artwork and menu place are unchanged.
- Verification: `npm run content:check`, `npm run test:grid` (220 passed) and `npm run build` passed; the Grimnir bloom was checked in headless Chrome. Claude Code (Claude Opus 5.5).

### Changed — human–AI collaboration record (2026-11-19)
- Added a rule to `AGENTS.md` and `docs/DOCUMENTATION.md`: `docs/AI_COLLABORATION.md` takes no dated entries; contributions are recorded in the journal and changelog. Claude Code (Claude Opus 5.5).
- Rewrote `docs/AI_COLLABORATION.md` to the shared text used in all of Babuni's repositories: how Babuni works with AI, who did what (the tools and recorded models named in this project's records) and where the details are. The earlier, longer version stays in the Git history. Claude Code (Claude Opus 5.5).

### Changed — Readers show one title; blooms preview the newest entry (2026-11-19)
- Standard documents (README, CHANGELOG and the `docs/` standard files) no longer repeat their module title: their own H1 is dropped, because the reader, the blooms and the module pages already show the title. Documents inside folders keep their H1, since there the title is only a file name.
- Changelogs and journals open on their newest entry. The text above the first entry moves to the end of the document under **About this log**; nothing is removed. Decision records get the same treatment but keep their own order.
- Small-bloom previews of changelogs, journals and decision records show the newest dated entry, its heading in bold and its first paragraph or bullet, instead of a description of what the document is. A source-derived entry now replaces a curated description for these three modules. Previews of other documents skip `**Label:** value` metadata lines and bylines. A folder card shows the opening of the folder's own README instead of "N Markdown documents".
- The Classic WoW Addons portal is a medallion combining all 20 projects' portal artworks, Action Emotes #1 at the centre and the rest of the emote family around it.
- Code in `src/lib/document-presentation.ts` and `src/lib/repository-content.ts`; tests in `tests/document-presentation.test.mjs` and `tests/repository-content.test.mjs`. The source-preservation test now allows exactly the dropped title and the two headings presentation adds.
- Verification: `npm run test:grid` (220 passed), `npm run content:check` and `npm run build` passed. Claude Code (Claude Opus 5.5) checked Eldgrim's changelog reader and small bloom and the collection tile in headless Chrome at 1280 px and 390 px: one "Changelog" title, the reader opening on 2026-11-19, the introduction at the end, log cards showing an entry, no page errors.

### Changed — The Great Iceflow Relay is its own project again (2026-11-19)
- The Great Iceflow Relay returned from the Classic WoW Addons collection to its own tile and its recreated repository `babunidev/TheGreatIceflowRelay`, because a WoW Forever edition was planned for it the same evening. Its id `the-great-iceflow-relay`, artwork, topics and menu place are restored, its old links and pages work directly again, and it no longer appears among the collection's folders or downloads. The catalog has 25 projects.
- Verification: `npm run content:check`, `npm run test:grid` (214 passed) and `npm run build` (296 public URLs verified) passed after pulling both repositories; the live site was checked after publishing. Claude Code (Claude Opus 5.5).

### Changed — 21 addon tiles become the Classic WoW Addons project (2026-11-19)
- The finished 1.12 and 3.3.5 addons and the EnchantVisuals client mod now come from one repository, `babunidev/ClassicWoWAddons`, as one project with a folder module per addon, a Downloads module linking all 21 install zips, and the collection's overview, journal, changelog and decisions. The catalog has 24 projects instead of 44. Retired ids: buxbrewcharge, buxbrew, amazin, roar, roarr, roarrunlimited, roarguild, roaremotetrigger, roarsounds, totemtimers, groupbufftoggle, lootfeed, battlereport, workthatgodbod, the-great-iceflow-relay, meleestartattack, warriorstartattack, buxbrewresist, buxbrewding, guildchatai, enchantvisuals.
- Old addresses keep working. `#project=<old id>` opens that addon's folder in the collection, and `&read=<module>` opens the matching document there (for example `#project=lootfeed&read=changes` opens `LootFeed/CHANGELOG.md`). The 252 former `/projects/<old id>/…` pages are generated forwarding pages with `noindex` and the new canonical address. Mapping in `src/lib/merged-projects.ts`, used by `src/scripts/grid.ts` and `astro.config.mjs`.
- Project groups and topic keywords follow the catalog. The sync's per-repository limit for extra Markdown documents rose from 200 to 400 because the collection holds about 265. The collection's portal artwork is a temporary composite of four of its addons' portals (`public/portal-content/ClassicWoWAddons.webp`).
- Tests no longer depend on the old ids or on a catalog of at least 45 projects.
- Verification: `npm run content:sync`, `content:report`, `content:check`, `npm run test:grid` (214 passed) and `npm run build` (285 public URLs verified) passed. Claude Code (Claude Opus 5.5) checked in headless Chrome against `astro preview` at 1280 px and 390 px: 19 checks passed, including one collection tile and no retired tiles in the grid, 21 folder cards and the downloads card, old links opening the right folder or document, an old static page forwarding, no sideways scrolling and no page errors.

### Added — Project icon in the reader and on big-bloom cards (2026-11-19)
- Every big-bloom card shows the project's round portal artwork in its top-left corner. Clicking it returns to the small bloom, exactly like Escape (`requestSmallBloom`), so a running transition finishes first. The card's title moves aside for it.
- The reader shows the same icon in its top-left corner. Clicking it closes the reader back to the big bloom, exactly like Escape or a backdrop click. The icon and the share button now sit in their own row above the reader's title. The About reader has neither.
- Code in `src/scripts/project-icon.ts`, `src/scripts/module-detail.ts` and `src/scripts/grid.ts`; styles in `src/pages/index.astro`.
- Verification: `npm run test:grid` (214 passed) and `npm run build` passed. Claude Code (Claude Opus 5.5) checked Button Game in headless Chrome against `astro preview` at 1280 px and 390 px: 28 checks passed (icon placement and artwork, the reader returning to the big bloom, every big-bloom card carrying one icon, the card icon returning to the small bloom without opening a reader, no sideways scrolling, no page errors). Captures added to the visual documentation. Not tested on a phone. Not deployed.

### Added — Share button in the reader and links to folder documents (2026-11-19)
- The reader has the same round share button as the big-bloom cards, in its top-right corner. It shares the view on screen: the module (`/#project=<id>&bloom=big&read=<module>`), or, inside a folder reader, the open document with `&doc=<path>`, e.g. `/#project=amberbrew-story&bloom=big&read=folder-lore&doc=lore/continuity-notes.md`. Back in the folder list it shares the folder again. The button is a keyboard tab stop in the reader and the title leaves room for it. The About reader has no share button.
- A `doc` link opens the reader at that document. It needs `read`, accepts only a Markdown path of the conservative folder-document form, and an unknown path leaves the folder list open. Parser in `src/lib/grid-deep-link.ts`, share URL in `src/scripts/module-share.ts`, reader in `src/scripts/module-detail.ts`, wiring in `src/scripts/grid.ts` (`openReader`), styles in `src/pages/index.astro`; tests in `tests/grid-deep-link.test.mjs`.
- Verification: `npm run test:grid` (214 passed), `npm run content:check` and `npm run build` passed. Claude Code (Claude Opus 5.5) opened both kinds of link in headless Chrome against `astro preview` at 1280 px and 390 px; 20 checks passed, including the copied links, the button position, no sideways scrolling and no page errors. Captures added to the visual documentation. Not tested on a phone. Not deployed.

### Changed — Documents re-synced after the repositories moved into `docs/` (2026-11-19)
- `npm run content:sync` refreshed all 40 connected repositories. Every concept and roadmap is now read from `docs/CONCEPT.md` and `docs/ROADMAP.md`; no repository lost a document. AmberbrewStory's `CANON.md`, `TIMELINE.md` and `WRITING-GUIDE.md` now come from `docs/` and still appear in its Docs folder. The snapshots also carry upstream text changes made since the previous sync; a scan of the new text for tokens, keys and webhook URLs found none.
- The ButtonGame concept link in `src/content/project-modules.json` points to `docs/CONCEPT.md`. The AmberbrewStory test accepts the writing references in either location.
- Verification: `npm run content:check`, `npm run test:grid` (212 passed) and `npm run build` (509 public URLs verified) passed; the built pages link 39 concepts in `docs/` and none in a root. Claude Code (Claude Opus 5.5). Not deployed.

### Changed — babuni.dev documentation moved into `docs/` (2026-11-19)
- Moved `CONCEPT.md`, `ROADMAP.md` and `ASSET_RIGHTS.md` to `docs/`. The root now holds only `README.md`, `AGENTS.md`, `LICENSE`, `CHANGELOG.md` and project configuration. Relative links in the moved files, in `README.md` and in `docs/` were updated, as were `AGENTS.md`, `.chatgpt/PROJECT_INSTRUCTIONS.md`, the BABUNI.DEV concept module in `src/content/project-modules.json`, and the documentation table in `docs/DOCUMENTATION.md`, which now states the root rule. `AGENTS.md` asks for new documents to go in `docs/`. Historical changelog entries keep the paths they used at the time.
- BABUNI.DEV is the first repository on the new layout; its concept and roadmap modules read and link the `docs/` files. Other repositories are unchanged.

### Changed — Concept and roadmap move into `docs/` (2026-11-19)
- The documentation contract now places the concept at `docs/CONCEPT.md` and the roadmap at `docs/ROADMAP.md`. Only `README.md`, `AGENTS.md`, `LICENSE` and `CHANGELOG.md` stay in a repository root. Each moved document keeps its earlier root location as `legacyPath` in `REPOSITORY_DOCUMENTS` (`src/lib/repository-content.ts`).
- `npm run content:sync` fetches the `docs/` location first and reads the root file only when the `docs/` file is missing or empty, so repositories can move one at a time. The snapshot records where the file actually was, and the module's source link points there. Snapshot validation, connection `paths` overrides, document asset names, the local babuni.dev documents and `npm run content:report` accept either location (`scripts/sync-repositories.mjs`, `scripts/build-document-assets.mjs`, `scripts/content-tools.mjs`, `scripts/repository-report.mjs`). The report's shared-contract section states the new layout; its table lists the actual locations.
- No repository has moved yet; the generated document index and on-demand assets are unchanged.
- Verification: `npm run test:grid` (212 passed, including a new fallback test with a fictional fixture), `npm run content:check` and `npm run build` (509 public URLs verified) passed. Claude Code (Claude Opus 5.5). Not deployed.

### Removed — Stale release worktree (2026-11-19)
- Removed the local Git worktree `../babuni.dev-release`, a detached checkout of `8e47ce5` made for the first VPS release on 2026-10-31. It had no local changes and its commit is part of `main`. The deployed release directory on the VPS is unaffected.

### Changed — Babuni Gaming source repository (2026-11-14)
- Babuni Gaming now reads its documents from the public `babunidev/babunigaming` repository at commit `8e2bd813`. The four standard documents present there are imported: `README.md`, `docs/DEVLOG.md`, `CHANGELOG.md` and `docs/CONTENT.md`. The existing Watch and follow and Videos modules stay. A scan of the imported documents for secrets found none.

### Added — Play Button Game module in the living grid (2026-11-13)
- Button Game has a new `play-live` resources module, “Play Button Game”, in its blooms. The small bloom shows a “Play Button Game” button; the big bloom and the reader add the clickable QR code and the line “Scan with your phone to join the live game and the top-100 high score list.” Both open `https://babuni.dev/Buttongame/` in a new tab. The QR code is in the big bloom's right half because the project tile covers the selected card's lower-left quarter. The module page `/projects/button-game/play-live/` shows the same content.
- Resources modules accept an optional `qr` image (`src`, `alt`, `caption`) that links to the module's first link. Validated by `npm run content:check`; type in `src/lib/project-modules.ts`, renderer in `src/scripts/module-qr.ts`, used by `module-preview.ts` and `module-detail.ts`, styles in `src/pages/index.astro`. The QR image is a lossless two-colour WebP rendered at 370 × 370 px from the supplied `buttongame-qr.svg`: `public/media/button-game/images/buttongame-qr.webp`.
- Verification: `npm run content:check`, `npm run test:grid` (211 passed) and `npx astro build` passed. Claude Code (Claude Opus 5.5) checked the small bloom, big bloom and reader in headless Chrome against `astro preview` at 1280 px and 390 px: the button and QR links point to the game and the page doesn't scroll sideways. The QR code was not scanned with a phone. Not deployed.

### Added — Play Button Game module with QR code (2026-11-13)
- The Button Game project page (`/projects/button-game/`) shows a “Play Button Game” button and a clickable QR code, both opening the live game at `https://babuni.dev/Buttongame/`, with the line “Scan with your phone to join the live game and the top-100 high score list.” The QR file from the game repository is kept unchanged in `src/assets/buttongame-qr.svg` and inlined by the build, because the `public/` image guard accepts only WebP. Markup and scoped `.bg-play` styles are in `src/pages/projects/[project]/index.astro`. Nothing is built under `/Buttongame/`.
- Verification: `npm run content:check`, `npm run test:grid` (211 passed) and `npx astro build` passed. Claude Code (Claude Opus 5.5) took headless-Chrome screenshots at 375 px and 1280 px against `astro preview`: no sideways scrolling, both links point to the game. The QR code was not scanned with a phone. Not deployed.

### Changed — Documentation voice and AI attribution (2026-11-13)

- Require first-person author narration in project documentation, factual changelog entries, and attribution by AI tool and verified model.

### Added — Share button on big-bloom cards (2026-11-13)
- Every big-bloom card has a round share control (share symbol) in its top-right corner. It builds that module's deep link (`/#project=<id>&bloom=big&read=<module>`); on touch devices with a system share sheet it opens the sheet, elsewhere it copies the link to the clipboard and briefly glows with a “Link copied” status (falls back to a copy prompt if the clipboard is unavailable). Clicking it does not open the reader. Code in `src/scripts/module-share.ts`, wired in `src/scripts/grid.ts`, styled in `src/pages/index.astro`; test added to `tests/grid-deep-link.test.mjs`. Like Read more, the button is not a keyboard tab stop in the spatial grid.
- Verification: `npm run test:grid` (211 passed). An AI headless-Chromium check against `astro dev` found 13 share buttons in the BABUNI.DEV big bloom; clicking the selected card's button copied `/#project=babuni-dev&bloom=big&read=videos` and left the reader closed. Not deployed; no phone test.

### Added — Living-grid deep links and a Play Morkahja link (2026-11-13)
- The homepage now opens a project from its address: `/#project=<id>` opens the small bloom, `&bloom=big` the big bloom, and `&read=<module>` the big bloom plus that module's reader (`read` implies `bloom=big`). Example: `https://www.babuni.dev/#project=morkahja-rpg&bloom=big&read=changes`. Module ids match `/projects/<id>/<module>/`. The link starts after the intro and follows the same queued selection path as a click, so a running shift finishes at its normal tempo. Closing the reader or the bloom removes the hash with `history.replaceState`; an unknown project or module leaves the grid as usual. Parser in `src/lib/grid-deep-link.ts`, wiring in `src/scripts/grid.ts`, tests in `tests/grid-deep-link.test.mjs`. Opening a project by hand does not write a hash.
- Morkahja has a curated `play` resources module, “Play Morkahja” (`https://www.babuni.dev/Morkahja/`), shown in its blooms. A project page with a `play` module shows its first link as a labelled button.
- Verification: `npm run test:grid` (210 passed) and `npx astro build` passed. An AI headless-Chrome check against `astro preview` opened the Morkahja big bloom at 4.4 s and the Changelog reader at 6.5 s, cleared the hash after the reader closed, ignored an unknown project, and found the Play button on `/projects/morkahja-rpg/`. Not deployed; no phone test.

### Changed — Reader-first documentation (2026-11-10)
- Rewrote the shared documentation standard to prioritize human-readable introductions, distinct document purposes, preserved technical history, source-backed status claims and accurate attribution. Added a [41-repository readability review](docs/READER_EXPERIENCE_AUDIT_2026-11-10.md) and linked it from the project README; recorded the editorial session in the development journal. No application code, imported snapshot, build or deployment changed.


### Changed — Azeroth Moments source repository (2026-11-10)
- Azeroth Moments now reads its documents from the public `babunidev/azeroth-moments` repository, which holds the implementation and fuller documentation, instead of the `AzerothMoments` documentation shell. The shell's snapshot was dropped. A scan of the imported documents for secrets found none.

### Changed — Ethera source repository (2026-11-10)
- Ethera: The Stonewrought now reads its documents from the public `babunidev/Ethera` repository, replacing the deleted `Ethera-docs`. Its ten standard documents were already there, and they are fuller than the old edition.
- `pull-repository.mjs --write` now drops snapshots of repositories that are no longer connected and reports them as `DROPPED`. There is a new test for this.

### Removed — WoW Forever Talent Design Atlas (2026-11-10)
- Removed the `talent-design-atlas` project at Babuni's request: its catalog entry, keywords, menu-group entry, `wowforeverstuff` connection and imported documents. The catalog now has 44 projects.

### Added — Eldgrim artwork (2026-11-10)
- Eldgrim now uses its supplied portal artwork, `public/portal-content/Eldgrim.webp`. It is a 900×900, quality-75 derivative (118 KiB) of the 1000×1000 original (170 KiB), sized to meet the 150 KiB portal limit.

### Added — ClearViewForever artwork (2026-11-10)
- ClearViewForever now uses its supplied portal artwork, `public/portal-content/ClearViewForever.webp`. It is a 1000×1000, quality-75 derivative (139 KiB) of the 1254×1254 original (515 KiB), made at Babuni's choice to meet the 150 KiB portal limit.

### Added — New repositories, folder modules and folder images (2026-11-10)
- Three new public repositories are now projects: ClearViewForever, Eldgrim and WoW Forever Talent Design Atlas (`wowforeverstuff`). Their summaries and keywords are AI drafts. They have no portal artwork yet. `wowforeveraddonsbabuni` is deliberately not published (Babuni's decision).
- Any connected repository can now list top-level `folders` whose Markdown appears as folder modules that open in the reader, as Amberbrew Story's do. Eldgrim uses this for eight folders.
- An image next to a folder document with the same name is imported, converted to WebP (`public/media/repositories/`) and shown centered above that document. This applies in the small bloom (up to four entries), the big bloom (up to twelve) and the reader's folder index. Small icons keep their size; larger images scale to fit.
- `pull-repository.mjs` accepts several repository names in one run and reports image changes. `--write` stores the paired images.
- The reader accepts folder documents only from connected repositories and their listed folders.
- Tests: `tests/folder-modules.test.mjs` (fictional fixtures). `npm run test:grid` (205 passed), `npm run content:check` and `npm run build` (510 URLs checked) passed. The layout was checked with a headless-browser fixture, not on the live grid or a phone.
- Published as commit `1fb7428`, release `20261110-025839-1fb7428-site`; `publish-site.sh` reported it verified. An AI spot check found `/llms.txt` (45 projects) and the three new project pages live.

### Added — Search and AI-search signals (2026-11-10)
- The homepage now carries structured data: a `WebSite` and the `Person` Babuni, linked to the `babunidev` GitHub account.
- The build now generates `/llms.txt`, a plain index for AI search tools: the site summary, a note on human–AI attribution and one line per project, generated from the current catalog. `search:check` verifies that its links resolve.
- Sitemap entries now carry `<lastmod>` taken from each project's latest repository commit date. Projects without a connected repository have none.

### Fixed — Page descriptions, author and publishing safety (2026-11-10)
- Document-page descriptions now use the first prose paragraph and skip headings and bylines (including bold `**By:**` lines). When a document has no usable sentence, they fall back to "<document> of <project>: <summary>". This removed the "By: Babuni" descriptions, the stray line breaks, and the 24 identical Source-page descriptions.
- Project structured data now names the author as Babuni, not Babuni.dev.
- `pull-repository.mjs --write` now adds a newly connected repository instead of failing validation.
- `publish-site.sh` now switches back to the previous release when the live check fails, and exits with code 5 (`VERIFY_FAILED`).
- Verified with `npm run test:grid` (196 passed) and `npm run build` (476 URLs checked). Published with the release below.

### Changed — Babuni Admin briefing (2026-11-10)
- Added a current handoff section to `docs/ADMIN_INTEGRATION.md`: which of the three publishing tools Babuni Admin already uses, the exact commands, output lines, exit codes, prerequisites and runtimes of `pull-repository.mjs` and `publish-site.sh`, the commit/push step between them, and rules for a shared publishing lock. Documentation only.
- `.claude/settings.local.json` (personal Claude Code permissions) is now ignored by Git.

### Added — Per-repository document pull (2026-11-10)
- Added `scripts/pull-repository.mjs`. It fetches fresh public documents for one connected repository (or `--all`), compares them with `src/content/repository-documents.json` and reports each new, changed or removed document. Only `--write` updates the snapshot, and only for repositories whose documents differ; a moved head with identical documents is left alone.
- GitHub API metadata requests use the desktop login (`gh auth token` as a Bearer header) to avoid the anonymous rate limit. The token is sent to `https://api.github.com` only; `raw.githubusercontent.com` downloads stay anonymous, and the existing public-visibility check still rejects private repositories. A test covers the token boundary.
- Verified by a dry run of `--all` (no `--write`) and the full test suite; nothing was written, committed or published.
- Updated `src/content/repository-documents.json` for the 24 repositories with document changes, including the upstream removal of AmberbrewStory's superseded chapter 07. `npm run content:check`, `npm run test:grid` (191 passed) and `npm run build` passed.

### Added — Single-document publishing (2026-11-09)
- Added `scripts/publish-document.mjs` and `scripts/publish-document.sh`. They render one committed document with the build's own functions, copy the live release with hard links, replace only the files that document feeds and switch the live link. The previous release stays on the server for rollback. Verified by dry runs against the live site and two publications of `docs/DEVLOG.md`; only babuni.dev documents are supported so far.
- Babuni Admin gained a Documents page that runs the same check and publish for the standard documents. No Astro build is involved.

### Changed — Code-backed admin integration assessment (2026-11-04)
- Expanded the integration report with actual admin routing/capability/profile evidence, website source/output dependencies and a staged implementation/acceptance matrix. No content-management or deployment feature added.

### Changed — Content-independent regression tests (2026-11-01)
- Replaced brittle historical prose, pinned commit, fixed catalog-count and media-inventory assertions with current-data checks and synthetic test fixtures.
- Preserved source validation, public/private repository boundaries, URL/asset safety and grid behavior testing.
- Documented the distinction between evolving portfolio content and stable testable behavior in `AGENTS.md`.
- Changes are proposed on a review branch; full suite results and deployment are not yet verified.


### Changed — Roadmap and admin integration planning (2026-11-04)
- Corrected current release checklist against recorded deployment evidence; separated pending live measurements from completed hosting checks.
- Documented the reviewed local Babuni.admin boundary and proposed website dependency/release contracts in docs/ADMIN_INTEGRATION.md. No targeted publishing functionality added.

### Changed — Randomized toy box and recent-update markers (2026-10-30)
- Pinned BABUNI.DEV as the first project on load and shuffled remaining projects once per page load. Grid shifts preserve semantic identity.
- Replaced update-priority placement with a gold corner label and additional gold portal ring on projects with verified recent public commits (provisional rule: five newest within fourteen days).
- Generated public activity metadata remains build-refreshed; offline local startup prepares cache without network. Tests added for shuffling and activity eligibility. GitHub changes are not proof of browser or build verification.


### Changed — Merge SoundCloud into babuni.musik (2026-10-30)
- Updated the About SoundCloud link to `https://soundcloud.com/babunimusik` and merged YouTube and SoundCloud resources under the existing babuni.musik music project.
- Removed Elixior as a separate public catalog tile and removed its active project modules, grouping, topics, and repository mapping. Historical documentation and past media references are retained.
- Source commits accepted; build and browser behavior not verified.


### Changed — babuni.musik (2026-10-30)
- Renamed the public Mighty Morkah music listing to babuni.musik and changed profile links to https://www.youtube.com/@babunimusik. Existing internal project ID and media references remain unchanged.


### Fixed — About portrait embedded in reader (2026-10-30)
- Special-cased the creative-supplied `/babuni-about-portrait.webp` in the client Markdown reader as an inline image; other Markdown image references continue to follow the explicit-media link policy.
- Added responsive reader styling (centered, maximum width 440px). The portrait was already uploaded to `public/` and referenced from `src/content/about.md`.
- Source edits committed on `main`; no build or browser verification run.


### Changed — About tone and Elsewhere descriptions (2026-10-30)
- Simplified the biography and website description, removing unnecessary grand claims and comparisons.
- Removed the identity hierarchy explanation from public About prose while retaining the correct Babuni author identity.
- Reformatted Elsewhere into ten separate links with short contextual descriptions, using previously confirmed URLs.
- GitHub edit committed; no build or tests requested.


### Changed — About voice and project hierarchy (2026-10-30)
- Restored first-person biography without beginning sentences with “I” or “My”. Clarified that Babuni directs and designs while AI assists with code and implementation.
- Identified Morkahja as a playable online game, Ethera as an early-stage project, and WoW addons as numerous smaller works rather than the portfolio's principal undertakings.
- Source update committed to GitHub; no build/test run.


### Changed — Personal About biography (2026-10-30)
- Expanded the public profile from an artist/maker introduction into a broader account of Alex's practical working life and creative interests.
- Included Germany-to-Sweden background, baking, food service, warehouse work, gardening, music, games, stories and creative technology without adding private contact or precise birth details.
- Revised prose to avoid sentences beginning with first-person “I” or “My”; preserved all Elsewhere destinations.
- GitHub source edit committed; no build or live acceptance requested.


### Changed — About, Elsewhere and help copy (2026-10-30)
- Rewrote the About source to describe **Babuni** as the creative identity, distinct from the **babuni.dev** portfolio.
- Expanded Elsewhere with confirmed Gaming, music and Anskar links; corrected Babuni Gaming's YouTube handle to `@babunigamingg`. Included Arcanite Brothers' public documentation while its external website URL remains unverified; the Anskar Etsy URL is also pending confirmation.
- Split the question-mark help text into navigable sections and removed the outdated Return to center control and click handler.
- Verification: GitHub content updates committed; no build, tests or live-site acceptance run (content-edit-only request).


### Changed — WebP portal paths and BuxbrewResist artwork (2026-10-27)
- Replaced eleven existing `portalArtwork` URL extensions from PNG to **WebP** and assigned `/portal-content/BuxbrewResist.webp` to the previously unillustrated BuxbrewResist project.
- Added an opt-in local helper `npm run artwork:import -- "/path/to/folder"` to normalize source WebP filenames (including spaces and casing), check container signatures, and copy or rename the **already-converted original files** into `public/portal-content/` without recompression.
- Added mapping/import tests. No original WebP file bytes were uploaded in the AI commit: the source images exist on Babuni.dev's local machine, outside this cloud chat's file access.
- **Temporary integration requirement:** content validation and GitHub CI cannot pass on the code-only commit until Babuni.dev stages and pushes all twelve original WebPs. Legacy PNGs may then be deleted and their deletions included in the artwork commit.

### Fixed — reuse living-grid tile elements at shift settlement (2026-10-27)
- Addressed a reported momentary **portal artwork flicker** immediately after autonomous rows/columns finish shifting.
- The shift-finish handoff previously updated logical history and repopulated stationary DOM cells, recreating affected portal image elements after arrival. It now rotates the *already-rendered tile DOM elements and their project-index identities* into the corresponding destination slots, then commits the shift history. Logos and their decoded image elements travel with the tiles and need no reattachment on visible settlement.
- The wrapping element moves only to the opposite offscreen buffer edge, where normal identity recycling is still allowed; spatial shifting, the 4.4-second tempo, bloom vacancy mapping, subject bubbles, manual dragging and project selection remain unchanged.
- Added tests for rows and columns in both directions, simultaneous independent lines, bloom-displaced visual columns, and settle-before-sync ordering.
- Root cause is supported by source inspection but real desktop/phone flicker resolution still requires Babuni.dev's eyes and browser checks.

## 2026-10-27 — Lazy project documents and automated verification

### Changed
- Replaced the interactive bundle's monolithic repository-document and raw-local-Markdown imports with a compact, build-generated index of module previews and up-to-1,600-character intros. The full original Markdown is emitted as separate same-origin static assets, and loaded only when a reader is opened.
- The small and big blooms still select modules synchronously, preserving established camera, movement, reveal and selection timing. Document detail displays loading/retry states, and cancels pending network work when closed.
- Added deterministic offline document-asset preparation before development, grid tests and production builds. Generated files are ignored in Git; reviewed snapshots and original Markdown remain the single source of truth.
- Added GitHub Actions on main pushes, pull requests and manual dispatch, running a locked install, tests and content-validated Astro build with Node 24.
- Added tests for source parity, public-only export, initial-bundle separation, intro fidelity, local asset existence and reader errors. This commit does not change project content, portal artwork, animation timing or user-approved bloom design.

### Verification
- Prior local result supplied by Babuni.dev: 92 grid tests passed, production build succeeded and npm audit found zero vulnerabilities, with a large JavaScript chunk warning. Post-change CI and browser performance measurements are pending; no speedup is claimed without evidence.

## 2026-10-26 — Uniform portal and symmetric indicator geometry

### Changed
- Standardized every project portal at a 56%-wide circular size (between the former 59% normal and 53% long-name sizes), independent of project-title length.
- Anchored the portal to a fixed 45%-height center within the square tile, with titles positioned separately beneath it; only title typography adapts to longer project names.
- Wrapped the portal, all three glowing square markers, and their topic wings in a shared local coordinate system. Marker centers now sit at equal radial distances above, left, and right of the portal, outside its rim and near the inner tile frame.
- Reanchored the existing top/left/right topic wings to their corresponding relocated squares, preserving bottom-corner origins and the current sequential reveal behavior.
- Added a focused structural and responsive geometry regression test for uniform diameter, equal marker radius and bubble attachment. Build/browser verification still pending for this particular adjustment.
### Added — three portal topic points and ambient hints during small bloom (2026-10-26)
- Extended the previous single glowing top square into **three** portal markers (above, left, right), each with one short provisional snippet for all 53 candidate projects. Direct portal hover/focus/tap reveals all three; this remains a temporary texture/functionality prototype.
- Manual inspection retains the portal-only activation region; the surrounding stone still selects and centers the project. No navigational links or sales language were added to the bubbles.
- Spontaneous hints now randomly activate only one of the three points per appearance, preferring a different point from the last hint.
- Hints continue on safe surrounding tiles while a small bloom is open; the centered/selected tile, displaced bloom row and tiles currently shifting are excluded. Opening/closing transitions, active user interaction, invisible/edge tiles, page-hidden and reduced-motion continue to suppress the effects.
- Retained the approximately five-second cadence and 1.7-second brief display, existing row/column shift logic, and project centering/bloom timings.
- Added tests for complete three-point labels, concise/unique snippets and nonrepeating ambient point selection. Local test suite, production build and visual/mobile checks are still outstanding.

### Changed — visitor-controlled blooms with independent living-grid shifts (2026-10-26)
- During an open small bloom, permit autonomous shifts of other rows and all nonprotected columns under the existing dice/timing rules. Protect only the selected row, selected column and immediate right-side bloom column.
- A right-side column that moves vertically through the displaced selected row interpolates horizontally at the same time, avoiding a sudden visual project-position jump when the shift commits.
- Clicking a tile already moving in a protected line immediately highlights it gold and queues recentering until the current shift finishes. Unrelated shifts instead pause for centering and resume after the bloom's entrance animation.
- Selecting another project closes the old bloom first, returns its neighbors over the existing 520 ms duration, and only then centers and opens the next; the queued destination turns gold immediately.
- Bloom transform transitions now apply only to displaced/returning tiles rather than delaying unrelated line shifts. The 53 project records, normal shift dice/timings, portal topic bubbles and initial spiral entrance remain unchanged.
- Added focused tests for shift/selection arbitration and continuous vertical crossing geometry. Full local tests and browser interaction checks are pending.

### Fixed — recurring ambient topic bubbles stay in view (2026-10-26)
- Adjusted automatic topic hints to a roughly five-second interval, with existing 1.7-second display duration.
- Busy checks (including autonomous shifts) now retry after 600 ms instead of resetting the entire wait. No queue of missed hints accumulates.
- Only choose fully onscreen project tiles with safe room around edges and the header/footer; use transformed DOM bounds.
- Passive viewport focus and stale pointer/touch focus no longer suppress hints indefinitely; active keyboard-visible project focus still has priority.
- Avoid repeating the immediately previous project when other candidates exist.
- Added tests for cadence, short retry behavior, onscreen eligibility and phone-size geometry.
- The creative visually approved the center-first small-bloom transition. New ambient behavior awaits their testing.

### Changed — project-wide author attribution (2026-10-26)
- Standardized the **Babuni.dev** author identity across accessible GitHub repositories: public README credits, World of Warcraft add-on manifests, applicable package metadata and current project documentation.
- Replaced generic author-role references in this portfolio's working documentation with the artist name while preserving distinct AI contributions and historical records.

### Added — center-first project selection, small bloom and ambient hints (2026-10-26)
- Selecting a visible stone tile centers its original source identity through a 720 ms eased camera movement. The portal still triggers its approved tiny topic bubble.
- Only after centering, the entire right-hand segment of neighboring tiles slides one cell right (520 ms), freeing a genuine adjacent cell containing the candidate's provisional short summary. Escape, Close, or selecting the centered project again restores the grid.
- Autonomous line shifts pause for the bloom; already-running shifts finish before a queued selection recenters.
- One existing glowing topic point occasionally reveals its tiny label for 1.7 s after a random 6.5–10.5 s idle interval. Teasers skip active interactions, focus/bloom, shifts, page-hidden and reduced-motion states.
- Added pure geometry/timing tests and a pinning regression test. Browser integration and the full local Node/Astro suite are still pending.

### Added — first portal-region topic bubble (2026-10-26)
- The small square above each project's colored portal glows when the portal itself is explored, revealing exactly one short topic label in a compact bubble contained within the same tile.
- Added 53 hand-selected provisional topic labels drawn conservatively from candidate summaries (e.g. "Reaction game", "Worldbuilding"), rather than placing full summaries or marketing copy in the popup. Original short descriptions remain stored separately.
- Hover activates only inside the portal, not across the tile. Keyboard focus and Enter/Space provide an accessible equivalent; a stationary touch tap toggles the bubble, whereas touch/mouse drags continue to pan the grid.
- Keep at most one topic active, clear it when tile identities/positions change, and exclude offscreen portal controls from keyboard focus. Retain the spiral, entrance animation, movement values, and temporary textures.
- Added topic coverage/length tests; full browser integration and hands-on visual review remain pending.

### Changed — use 53 real candidate names in the prototype grid (2026-10-26)
- Replaced 45 numbered demo labels with 53 distinct named candidates from `docs/PROJECT_INVENTORY.md`, preserving the inventory's provisional recent-to-old order and BABUNI.DEV at the center.
- Attached a provisional ID, one-line summary, evidence category and portal tint to each candidate so future information bubbles can reuse short descriptions. The titles and metadata are **not** verified or approved portfolio exhibits.
- Kept the original spiral assignment, offscreen recycling, manual controls, slow shifts, and the 373 ms initial reveal. No final portal textures or new navigation features were introduced.
- Allowed long authentic titles to wrap and fit more comfortably on the same tile component.
- Updated catalog and spiral/intro tests for the 53-candidate source.

### Verification
- Inventory row count, consecutive ordering, and 53 distinct generated IDs were checked against the current inventory. A fresh full Node/Astro build and visual review on Babuni.dev's PC remain pending.

### Added — spiral entrance animation (2026-10-26)
- On initial page load, grow the initially visible demo tiles into place one by one in center-out clockwise spiral order, beginning with BABUNI.DEV. Each tile animation lasts 373 ms; 68 ms stagger makes a 45-tile view complete in approximately 3.4 seconds.
- Animate the stone face independently of the grid-tile transforms used for row and column motion. The scene itself does not wait for a simulated network load.
- Run the sequence only once per page load, not on recycled tiles or resize. Cancel unfinished entrances when navigation or autonomous shifting starts; bypass the effect for reduced-motion users.
- Added pure ordering and timing regression tests. Browser appearance and full local suite still require Babuni.dev verification.

### Fixed — project identity swapping at the end of an autonomous shift (2026-10-26)
- Before moving a row or column, reserve project identities for the incoming offscreen tiles. Previously, a tile could slide into view as one numbered/color-coded project and abruptly turn into another when the shift completed.
- Prefer an already safe offscreen identity, or reuse the identity of the tile departing at the opposite edge. Keep existing visible tile identities unchanged. The ordinary spiral placement, manual speeds and shift timing are not changed.
- Added regression tests for row shifts in both directions, column shifts in both directions, and opposite-moving simultaneous lines. Full local tests and Babuni.dev visual confirmation remain pending.

### Changed — 45-project demo and stale test correction (2026-10-26)
- Added 45 distinct demo identities: BABUNI.DEV and PROJECT 02–45, so the centered 1920×1080 viewport can initially display 45 unique project tiles. Repeats remain necessary if panning exposes more than 45 partially visible tiles.
- Moved demo content into a small independent module and added catalog/desktop spiral coverage tests. The spiral allocator and movement controls were not changed.
- Updated two stale movement tests found in Babuni.dev's 28/30 run: assertions expecting prior (half-speed) settings, and an unrealistic speed-peak requirement with a 180px cursor-lead brake. The new test explicitly exercises maximum speed with sufficient lead.

### Verification
- Babuni.dev's previous local suite: 28 passing, 2 outdated movement-test failures. Fresh full tests and real desktop inspection remain pending for the new revision.

### Added — spiral-first project recycling (2026-10-26)
- Switched placeholder assignment from an indefinitely repeated coordinate hash to a clockwise center-out spiral, starting with BABUNI.DEV and then PROJECT 02 above, PROJECT 03 upper-right, through PROJECT 09 upper-left, and PROJECT 10 above the next ring.
- Added visibility-aware project residency: keep content identifiers while visible or in a two-tile offscreen band, release older offscreen positions, and prioritize distinct projects in the current viewport before repeating.
- Preserve a completely filled grid, even with fewer distinct project records than visible cells: repeat the real project list rather than rendering empty or neutral filler.
- Keep the existing finite DOM tile pool, manual movement controller, and autonomous row/column movement intact.
- Ten new placement tests cover spiral order, repeats with five projects, uniqueness during scrolling and responsive viewport simulations, offscreen retention, both-edge entrance detection, and line-shift identity mapping.

### Verification — spiral-first project recycling
- Ten focused pure-placement Node tests passed in an isolated local run. A full Astro build, local integration suite and Babuni.dev's desktop/mobile visual review are still pending.

### Changed — manual movement tuning (2026-10-26)
- Doubled mouse/touch maximum pan speed (440 to 880 CSS px/s) and arrow-key speed (130 to 260 CSS px/s), with correspondingly doubled acceleration and deceleration settings.
- Kept the 180 CSS px cursor-lag cap and autonomous shifting cadence unchanged.
- Added a test asserting the requested tuning values. Full post-change local test and browser review pending.

### Fixed — seeded shift test coverage, 2026-10-26
- Corrected a false-negative assertion in the no-same-direction shift test. Consecutive small seeds (0–399) all selected the row axis on the first output of the test RNG, so the test failed its expectation that columns were also covered.
- Explicitly exercise 200 reproducible rounds for each axis, including the same-direction restriction and earliest-successful-initiative priority. No application or movement algorithm was changed.

### Verification — seeded test fix
- An isolated local Node run of the corrected axis-forcing test passed. Babuni.dev's full pre-fix `npm run test:grid` previously reported 18 passing and 1 failing tests. Babuni.dev subsequently pulled `eef55d0` and verified the complete local `npm run test:grid` suite: **19 passed, 0 failed**.

### Changed — movement refinement, 2026-10-26
- Replaced per-keypress arrow jumps with frame-driven, smoothly accelerating and decelerating held-arrow navigation (provisional 130 CSS px/s ceiling).
- Added a tunable pointer-follow speed ceiling (provisional 440 CSS px/s), short acceleration ramp, and bounded cursor lead. Movement stops on pointer release without a delayed catch-up.
- Restricted each autonomous round to at most one moving line per direction, preventing multiple same-direction row blocks; applied the analogous provisional rule to columns.
- Preserved grid recycling, initial centering, and pause/resume behavior for autonomous shifts.

### Verification — movement refinement
- The isolated equivalent TypeScript implementation passed 18 Node tests and strict TypeScript checks; an isolated Chromium preview checked mouse speed limiting, continuous arrow motion, finite tile pool, shift pause/resume and reduced motion on desktop and phone-sized viewports. The committed Astro application and the new complete test suite still require Babuni.dev's local run and visual review.

### Added
- Experimental autonomous one-cell row/column movement, including randomized direction and provisional d20/initiative rolls (+4, +3, +2, +1, then zero).
- Pausing an in-progress line shift during mouse/touch dragging; resuming after release; deferring new rounds during drag and tab invisibility; disabling automatic motion under reduced-motion preference.
- Five additional seeded shift-engine tests covering dice, line eligibility, source identity through alternating axes, and easing.

### Verification
- Ten Node tests and strict TypeScript checking passed locally. Isolated Chromium previews passed pause/resume, desktop and phone-sized layout, and reduced-motion checks. Physical mobile testing and a full post-commit Astro build remain open.

### Added
- Initial mechanical grid prototype: responsive square tiles, initially centered logical origin, unrestricted pointer dragging, fixed-size recycled DOM pool, keyboard pan and recenter controls.
- Unit test suite for sizing, exact center alignment, edge coverage, ring-buffer reassignment, and stable placeholder mapping.
- Temporary colored-circle tiles for mechanics testing; not final stone and portal designs.

### Verification
- Five grid geometry unit tests passed locally. Isolated Chromium preview checks verified initial centering and drag coverage for 1920×1080, 768×1024 and 390×844 viewports. Full Astro build and physical touch testing remain pending.

### Added
- Dated foundation review (`docs/REVIEW-2026-10-26.md`) with findings, verification scope, and human–AI attribution.
- README local development prerequisites and install/run/build commands.
- Initial Astro 7 project foundation: package scripts, lockfile, TypeScript configuration, base page, favicons, and editor configuration (Babuni.dev's commit `294831c`).
- Project documentation baseline: concept, roadmap, agent guidance, design, architecture, content policy, decisions, journal, collaboration policy, and ChatGPT project instructions.
- Updated README describing the portfolio's goals and documentation.

### Changed
- Integrated local Astro foundation and documentation on `main` in merge commit `5902121`, preserving both agent instruction sets in AGENTS.md.
- Aligned documented workflow to Babuni.dev's decision to develop directly on `main` unless requested otherwise.

### Fixed
- Stale current framework status in D-011 and missing independent-build evidence in the architecture baseline.

### Verification
- On 2026-10-26, an independent text-source snapshot of `ea90117` installed with lifecycle scripts disabled and passed `npm run build` (one static page). Manifest/lockfile consistency and relative Markdown links passed inspection. Dedicated type checking, browser testing, and dependency vulnerability auditing were not performed.
- Babuni.dev reported Astro 7.4.2 starting successfully at localhost:4321 before the merge. The repository content and merge commit were verified on GitHub. At that time, no post-merge build or browser test had been independently performed.

### Added — 2026-10-26: project inventory research memory
- Added `docs/PROJECT_INVENTORY.md`, a provisional 53-entry catalog of potential portfolio works with one-line descriptions, evidence levels and project relationships.
- Linked the research inventory from README and recorded its provenance and limitations in the development journal.

### Verification
- Documentation writes confirmed by GitHub. No application code was changed and no build/browser tests were run for this documentation-only update.

## Conventions

Each future entry should include the change, its user-visible or technical effect, and optionally a PR/commit reference. Avoid duplicating brainstorm narratives from DEVLOG. Date releases when actual releases happen; do not invent version numbers.

- Distinguish keyboard-visible project focus from stale pointer/touch button focus, preventing another indefinite suppression path.

- Follow-up: close the bloom corridor smoothly even when a right-side vertical shift is paused mid-cell, preserving its vertical progress and resuming it after collapse.

## 2026-10-26 — Occupied-column shifts and two-cell small bloom

### Added
- A second small-bloom module below the selected tile: provisional topics and inventory evidence. Both modules reserve actual visual cells.
- Shared vacancy insertion/inversion geometry and regression coverage, including a future 3×3 vacancy mapping (not a full-bloom implementation).

### Fixed
- Vertical shifts select actual occupied visual columns and commit matching source identities, removing sideways interpolation across displaced rows.
- Expansion waits for shifts affecting either displaced run, including far-right columns.
- Map dragging and arrow navigation close a bloom while allowing camera movement immediately.
- Unrelated shift starts no longer dismiss portal topic bubbles. Bubble bottom-left anchors now meet the top of their rotated glowing squares.

## 2026-10-26 — Outward topic wings

### Changed
- Topic bubbles may overlay neighboring tiles. Left anchors bottom-right, right bottom-left, and top bottom-center; shared readable sizing replaces the cramped right bubble. Active topic tiles render above neighboring tiles and bloom modules.

## 2026-10-26 — Organic topic reveal

### Changed
- Portal exploration reveals the three topic wings cumulatively in a fresh random order, with 260–420 ms between successive bubbles. Ambient hints continue to reveal one point. Pending reveals cancel when topics close.

## 2026-10-26 — Preserve calm shifts and remove bloom return glitch

### Fixed
- Removed shortened shift completion when closing or switching a bloom. The fixed 4.4-second shift duration and easing remain in force; all tile selections show gold and wait for the active shift before centering/opening.
- Limited bloom transform transitions to opening/closing phases, preventing displaced tiles from animating backward after vertical shift slot reassignment.
- Project visibility reservations use occupied visual positions while bloom rows are displaced.

## 2026-10-26 — Waiting pulse and first portal artwork

### Added
- A gentle gold outline pulse on the queued project while opening, switching or closing waits for a shift. Reduced motion keeps a steady outline; the selected control exposes its busy state.
- Babuni.dev’s supplied `PortalContentBabuniDev.png` in the BABUNI.DEV portal, centered behind a circular mask and recessed rim. Artwork follows semantic identity through tile reuse.

## 2026-10-26 — One action across the whole tile

### Changed
- Each tile now has one full-face button for hover/focus topics and click/tap/keyboard project selection. Portal graphics are decorative rather than a separate button.
- Removed the portal-only touch toggle and extra keyboard stop; whole-tile topic reveal keeps its randomized sequence.

## 2026-10-26 — Mobile center topics and persistent bloom panning

### Added
- On primary coarse-pointer/no-hover devices, the tile covering the screen center reveals its topics during browsing. Center ownership follows panning and shifts; ambient hints do not compete with it.

### Changed
- An open bloom stays attached to its project during pointer/keyboard panning instead of closing on drag. Selecting another project keeps the established close-first switch and normal shift waits.

### Fixed
- Bloom geometry and selected identity survive panning beyond the bounded rendered tile pool and returning.

## 2026-10-26 — Topics defer to the open bloom

### Fixed
- Suppress topic bubbles on the physical tile whose bloom is open, for hover/focus and mobile center discovery. Other tiles and repeated project instances retain normal topic behavior. Opening clears any already-visible anchor bubbles.

## 2026-10-26 — Content-backed, sampled small-bloom modules

### Added
- A shared module catalog with text/document, image-gallery, local-video/external-embed and resource previews. BABUNI.DEV has twelve populated modules; Button Game has exactly five, with its other definitions empty.
- Up to nine populated previews sampled without replacement per opening, with shuffled sequential reveals after space is cleared. Pending reveals cancel when closing/switching.
- Two supplied screenshots and four web-ready MP4/poster derivatives from selected short visual-documentation recordings; no autoplay, on-demand native playback and gallery navigation.
- Authoring guide for project content and media folders.

### Changed
- Bloom vacancy mapping supports previews on both sides of the fixed project anchor. Every selected module reserves a real cell; shift eligibility follows the complete sampled footprint.


## 2026-10-26 — Button Game portal artwork

### Added
- Button Game portal uses the supplied PNG logo through the existing circular mask. Project catalog entries now declare optional portal artwork URLs.


## 2026-10-26 — Eight modules around the center

### Fixed
- Cap small-bloom previews at eight and remove the extra right-hand slot, forming a 3×3 square including the project tile. Larger catalogs still sample randomly; five-module projects remain five.


## 2026-10-26 — Draggable big bloom and module detail

### Added
- Bottom-right Read more controls and module-body activation in small bloom; enter a project-only draggable big bloom focused on the selected intro.
- All populated project modules in distinct surrounding slots with randomized sequential reveals; top-left project portal returns to the retained small bloom.
- A second Read more opens full-page document, image-gallery, video-collection or resource detail; Back/Escape returns one level, preserving big-bloom camera position.
- Keyboard pan/Home, native modal focus containment, reduced-motion handling and image-only browser fullscreen controls.
### Changed
- BABUNI.DEV’s four recordings now share one Videos module, leaving nine populated modules total. Small bloom still samples eight; Button Game still has five.
- Big-bloom entry waits for an active shift at its original tempo. Underlying grid motion is suspended while exploring big bloom and resumes after returning.


## 2026-10-26 — Big bloom grows inside the living grid

### Changed
- Big bloom now reserves real space in the living grid instead of opening a separate modal canvas. Surrounding project tiles stay present and nonconflicting shifts continue.
- Each large module spans exactly 2×2 tile cells. The original-size project tile occupies the selected module’s lower-left quarter as Back; Read more stays bottom right.
- Selected preview transitions into the center; remaining modules reveal top-first clockwise. Collections larger than nine extend downward in three columns.
- Large text previews expose longer source excerpts; image/video previews add collection context.
### Removed
- Big-bloom header strip, reduced top-left portal clone, separate camera and persistent instruction line. A small corner help tooltip replaces the instruction strip in big bloom.


## 2026-10-26 — Four additional portal images

### Added
- Supplied portal artwork for FavorCraft, FlourishForever, ResistForever and SocialForever, explicitly assigned through the existing project catalog.


## 2026-10-26 — Stronger action and waiting feedback

### Changed
- Stronger gold tile acknowledgement and preparation glow; waiting pulses use a slightly faster 1400 ms cycle instead of 1600 ms.
- Read more stays highlighted/busy while a bloom depth change waits for a shift. Read more, Back, Close, resource actions and project tiles acknowledge pointer/keyboard presses immediately without delaying navigation.
- Tile busy state covers centering and bloom preparation as well as queued shifts; reduced-motion feedback remains steady.


## 2026-10-27 — Content validation and authoring

### Added
- Local content validation with field-specific errors, automatic validation before production builds, and blank module templates that leave live content untouched.


## 2026-10-27 — Five more project portals

### Added
- Supplied portal artwork assigned to Anskar Grotzschnapf, Azeroth Moments, Local AI Workstation, Local Prompt Lab and RoarForever.


## 2026-10-27 — Framed detail reader

### Changed
- Module detail now opens as a centered square panel with a visible grid surround, gold frame, internal scrolling and a gentle 420 ms fade/grow entrance.


## 2026-10-27 — Hidden scrollbars

### Changed
- Hide scrollbars across the site while preserving native content scrolling.


## 2026-10-27 — Repository-backed project documentation

### Added
- Explicit repository/status mapping for all 53 project tiles, a standard ten-document extraction contract, revision-pinned public source snapshots, repository refresh/report commands and source validation.
- Connected 34 tiles to 33 public repositories, including the shared Human–AI Development Journal source. Imported 303 documents from 32 remote repositories; BABUNI.DEV documents use local source text.
- Public repository-coverage report listing missing sources, private-review tiles and unresolved project families.
### Changed
- Matching text modules now use source documentation directly; curated previews and existing media/resources are retained. Empty or missing upstream documents do not create filler modules.


### Fixed — first CI finding (2026-10-27)
- Preserve generated big-bloom intros exactly instead of re-truncating them when displayed. The first CI run passed 96/97 tests and exposed this one-character mismatch.
- Update GitHub Actions checkout/setup-node to v5 for the Node 24 runner. Post-fix CI verification is still pending.


### Added — client bundle-size report (2026-10-27)
- GitHub Actions now reports raw and gzip sizes of the largest emitted JavaScript files after a successful build, with a read-only local measurement script.
- Clean Node 24 CI verification on `3041e01`: 97 tests passed and Astro build succeeded. A >500 kB chunk warning remains, so no claim of completed bundle optimization is made.


## 2026-10-27 — Complete supplied WebP artwork and retain reader attribution

### Added
- Commit all fifteen supplied WebP portal images, including newly assigned ROARR, The Great Iceflow Relay and WorkThatGodBod artwork.
### Fixed
- Restore clean-checkout content validation/builds by including the WebP binaries referenced by project metadata.
- Preserve View source and credit footers when asynchronous document reading succeeds, fails or retries.
### Removed
- Superseded portal PNGs, matching Babuni.dev’s local WebP conversion; historical originals remain recoverable from Git.


## 2026-10-27 — Render repository Markdown as document structure

### Fixed
- Render repository Markdown emphasis, inline/fenced code, blockquotes, hard breaks, nested/ordered lists, task lists, strikeout and tables in the detail reader instead of exposing raw formatting markers.
- Resolve relative documentation links against the original source and support reader-local heading navigation.
### Added
- Maintained Markdown token parsing with explicit safe-DOM rendering and regression coverage for the reported WorkThatGodBod document plus all 303 imported documents.


## 2026-10-27 — Dismiss the reader from its surround

### Changed
- Close the detail reader by clicking/tapping its outside surround or pressing Escape. Remove the Back to big bloom button.
### Fixed
- Keep text-selection drags and inside-panel clicks from accidentally dismissing the reader.


### Fixed — Markdown in bloom previews (2026-10-27)
- Small and big bloom text now renders Markdown using the same safe DOM renderer as the reader. Generated excerpts retain formatting instead of flattening it. Preview links remain labels so card navigation stays consistent.


### Added — Persistent project navigation and visual history (2026-10-27)
- Header available across grid, small bloom, big bloom and reader, with About and a searchable list of all 53 project tiles. Selecting a project centers and opens it through the existing shift/close sequence.
- Archived all 19 available saved browser verification captures in the Visual documentation gallery with historical-context captions.


### Changed — Mobile reader, activity and contextual controls (2026-10-27)
- Phone readers use an edge-to-edge taller rectangle below the header, without the decorative frame, retaining at least 64px below for dismissal. Desktop retains the square framed reader.
- Reader dismissal shrinks/fades the panel before removal; reduced motion closes immediately. Header activity is centered and names the project, bloom depth or document being read.
- Replaced bottom instruction text and big-bloom help with a far-right header help control supporting hover, keyboard and tap. Removed the small-bloom Close button.
- Expanded About into a WIP introduction with source-backed project interests and GitHub, CurseForge, Instagram and YouTube links.

## 2026-10-27 — Documentation audit #28 (documentation-only)

### Corrected
- Refresh README's stale **11-image** description to the **15 original WebP portal artworks** already checked into the Git tree.
- Bring README test wording forward from the historically successful 97-test CI stage to also record the later **126-test** result in the development journal, without claiming another run during this audit.
- Clarify that Astro 7, TypeScript/browser DOM modules and Marked are implemented dependencies, whereas Svelte is **not installed** and remains only a possible future technology.

### Recorded
- The current four-depth interaction contract, 53 **candidate** tiles versus 34/33 repository connections, 15 supplied portals, shared header/Projects search, safe Markdown reader and archived screenshot provenance.
- External GitHub project documentation is captured in **static, revision-pinned snapshots** requiring explicit `content:sync` and subsequent checking/building; today's docs-only commit does not refresh or deploy those snapshots.
- Preserved the original extensive journals, decisions, source, media and client tests without reformatting away earlier creative corrections.

**Verification:** GitHub tree, source, docs and dated Git review; Markdown relative-path and unchanged-file checks following commit. No new Node tests, Astro build, browser session or physical phone test executed here.

### Changed — WebP for every published image (2026-10-27)
- Converted all remaining screenshot/gallery/poster images and SVG favicon to WebP, updated gallery/poster references, and removed the unused legacy ICO duplicate from publication. Existing portal WebPs remain unchanged.
- Public-image format/signature checks now run before builds; originals are preserved outside public assets.


### Fixed — Clicks no longer pause active shifts (2026-10-27)
- Pointer presses acknowledge selection without freezing an active line shift. Only actual drag movement past the existing 9px threshold brakes playback.
- Dragging gradually brakes and resumes shift playback over 280ms; the normal uninterrupted shift still takes 4.4 seconds. Hidden-page and reader pauses remain immediate.
- Cached source-coordinate and row-vacancy calculations reduce repeated rendering work without changing geometry; stable transforms and busy attributes avoid redundant writes. Added an opt-in local development frame sampler.


### Changed — Highlight-first keyboard exploration (2026-10-27)
- First Tab into the grid highlights its center item. Arrows choose spatial neighbors without opening or continuously panning; Space/Enter activates the highlighted tile or module.
- Keyboard highlight survives opening/return across small bloom, big bloom and reader; Escape returns one stage. Tab from the highlighted primary control reaches the header menu.
- Updated controls help. Pointer/touch behavior and approved motion timings remain unchanged.

### Changed — browser branding (2026-10-27)

Disabled the Astro development toolbar through project configuration. Replaced the favicon with a transparent, graphic-only B WebP (64×64, 7,926 bytes), with a versioned URL to refresh cached icons. Archived the browser verification capture.


### Header B mark — 2026-10-27

Babuni.dev additionally requested the B to the left of BABUNI.DEV in the persistent header, using WebP, and explicitly authorized committing, pushing, updating and restarting the local site for future changes. AI reused the transparent 64×64 favicon at 32×32 CSS pixels, with fixed dimensions and decorative empty alternative text beside the existing accessible brand name. This adds no image duplicate or interaction changes.

## 2026-10-27 — Reader scroll handle

### Added
- A reader-only frameless gold scroll thumb: drag to move quickly through long content and see the current position. It hides when content fits; native wheel/touch reading remains available with generic scrollbars hidden.
- Keyboard support for the focused thumb (arrows, Page Up/Down, Home/End), live overflow resizing, and geometry tests. Both browser captures are archived as WebP, including the superseded first preview.

## 2026-10-27 — Retain grid coordinates through long sessions

### Fixed
- Preserve cached source coordinates across settled shifts instead of clearing the complete cache each time. Remap cached destinations through only newly appended shifts, falling back to authoritative history for uncached residents.
- Evict individual least-recently-used entries at the 2,048-entry bound instead of flushing the viewport. Avoid vacancy allocations in historical shifts without vacancies. Add long-history/eviction regressions and a reproducible calculation benchmark. No timing, scrolling or geometry changes.

## 2026-10-28 — Documentation-only publication preparation

### Added
- Recorded the chosen public-documentation/private-implementation boundary and the four prepared editions in docs/PUBLIC_DOCUMENTATION_PLAN.md. No repository visibility or website source status has changed; remote publication and import remain pending.

## 2026-10-28 — Connect four public documentation editions

### Added
- Connected Ethera, Morkahja RPG, MorkahjaWorld and arcanitebrothers to their separate public documentation repositories. Imported exactly forty anonymously verified Markdown documents pinned to their public commits; existing snapshots remain unchanged.
- Added boundary regression coverage excluding private implementation snapshots, and updated the connection report to 38 mapped tiles / 37 public sources.

### Fixed
- Skip Edition metadata when selecting a source preview paragraph, so newly connected project cards show actual project content; preserve full document text and attribution in the reader.

## 2026-10-28 — Preserve blooms on resize; add supplied portal artwork

### Fixed
- Keep selected/pending projects and small blooms during viewport pool rebuilds instead of closing them. Retain responsive logical map position and rescale active camera endpoints without restarting or accelerating motion. Existing big-bloom and reader states remain intact.

### Added
- Original supplied WebPs for BattleReport, Ethera, RoarGuild and WarriorStartAttack, mapped to their existing semantic project IDs. Nineteen original portal artworks are now present; imported files were not edited/recompressed.
- Responsive coordinate regression coverage, production artifact-size reporting (`npm run production:report`), local uncached loading measurements and an explicit analysis of the existing large-chunk warning. The warning is not suppressed or claimed resolved.
- Archived all three browser captures, including a failed measurement-server preview, as WebP with historical context.

## 2026-10-28 — Human curation of the project catalog

### Removed
- Removed WoW Forever Talent Design Atlas, Redridge Recipe Planner, Human–AI Development Journal and Morkahja — World and Peoples as independent website projects, as directed by Babuni.dev. Removed their topic/search data and source mappings, plus the now-unconnected wowforeverstuff and Redridge cached documents. No GitHub repositories were deleted.

### Changed
- Retain 49 project entries, with 35 connected tiles / 35 public sources. BABUNI.DEV still contains its journal, decisions and human–AI collaboration modules.
- Identify retained MorkahjaWorld as the worldbuilding project in the tile summary/topics and add a human-scope clarification module. Existing public source text predates this correction and was not silently rewritten.

### Added
- Map supplied ArcaniteBrothers.webp to Arcanitebrothers, preserving its exact original bytes. Twenty portal artworks are now mapped. Added removal/coverage regressions and updated active-catalog reports.

## 2026-10-28 — Two additional project withdrawals

### Removed
- Removed The Amberbrew Family and Practical Templates Creator from the active catalog, both topic maps and unresolved repository mappings at Babuni.dev’s request. The active list now has 47 projects; no repository or source document was deleted.

## 2026-10-28 — Warehouse candidate withdrawal

### Removed
- Removed Warehouse Performance Model from the active grid/search catalog, topic maps and unresolved repository mappings at Babuni.dev’s request. The list now contains 46 projects; connected sources and documents are unchanged.

## 2026-10-28 — GuildChatAI withdrawal

### Removed
- Removed GuildChatAI from active grid/search, both topic maps and repository mapping at Babuni.dev’s request. Removed its ten now-unconnected cached documents; the GitHub repository is untouched. Active totals: 45 projects / 34 public sources.

## 2026-10-28 — Dual-PC Streaming Setup withdrawal

### Removed
- Removed Dual-PC Streaming Setup from active grid/search, both topic maps and unresolved repository mappings at Babuni.dev’s request. The active list now contains 44 projects; no imported documents or repository were deleted.

## 2026-10-28 — Mech-Arena withdrawal

### Removed
- Removed Mech-Arena from active grid/search, both topic maps and unresolved repository mappings at Babuni.dev’s request. The active catalog now has 43 entries; connected sources and imported documents are unchanged.

## 2026-10-28 — Local Prompt Lab folded into Anskar Grotzschnapf

### Removed
- Removed Local Prompt Lab as an independent grid/search project, including topics and its unresolved repository mapping, at Babuni.dev’s direction that it belongs within Anskar Grotzschnapf. Active catalog: 42 projects. Its supplied WebP remains preserved, with no standalone assignment.


## 2026-10-28 — Stable curated grid and neutral fillers

### Fixed
- Preserve continuing tile identities when shifts settle; protect departing projects until their animation finishes. Entering tiles receive their final identity before moving.
- Use five neutral filler identities instead of cloning visible projects when the catalog cannot fill all occupied positions. Fillers have no project, portal, bubbles, navigation or menu entry.

### Added
- Rocket Game 42, its public repository connection and ten reviewed source-document snapshots.
- Gray engraved-diamond filler styling and regression coverage for catalog size changes, panning and displaced bloom columns.
- Two archived WebP browser captures and a complete menu-grouping proposal for human review.

### Changed
- Display names: Morkahja, Morkahja Worldbuilding and Roar Guild; stable identifiers retained. Community Roar Guild now uses the existing guild WebP, shared with the addon entry.
- No tile sizing or animation timing changes; menu grouping remains a proposal.


## 2026-10-28 — Bound neutral tiles, grouped menu and music projects

### Fixed
- Stop neutral tiles accumulating through the offscreen retention band. Three neutral identities are unique in the viewport and shift overlap; repeated real projects fill unavoidable shortages. Continuing/staged tile identities remain stable, including intermediate camera synchronization.

### Changed
- Use three subtle neutral marks (diamond, circle and square) instead of five indefinitely repeatable fillers. Tile size and movement timing remain unchanged.
- Group only the Projects menu into World of Warcraft, Morkahja, AI, Games and Music. Search filters within the same headings and direct navigation remains unchanged.
- Rename the repository-backed addon to RoarGuild Add-on, remove its supplied logo assignment, and retain the existing guild logo only on the Roar Guild community tile.

### Removed
- Duplicate Morkahja Admin Console tile; retain Arcanitebrothers and its existing public documentation connection. No repository or document snapshot was deleted.

### Added
- Mighty Morkah and Elixior as separate music projects with author-supplied descriptions and public YouTube/SoundCloud links. The planned gaming-video migration is labeled as planned, not completed. Analubia remains after Babuni.dev withdrew the removal suggestion.


## 2026-10-28 — Buxbrew character artwork

### Changed
- Assign the supplied `BuxbrewCharacter.webp` to Buxbrew — character story, as requested by Babuni.dev. Original WebP bytes preserved.


## 2026-10-28 — Morkahja portal artwork

### Changed
- Assign Babuni.dev’s supplied `Morkahja.webp` to Morkahja (`morkahja-rpg`), preserving the original WebP bytes.


## 2026-10-28 — TotemTimers artwork

### Changed
- Assign Babuni.dev’s supplied `TotemTimers.webp` to the TotemTimers portal, preserving its original WebP bytes.


## 2026-10-28 — Babuni Gaming

### Added
- Babuni Gaming as a separate Games-menu project with Overview, Gaming and add-ons, and Watch and follow modules.
- Author-supplied YouTube, CurseForge and Instagram profile links; existing add-ons and Azeroth Moments retain their own project identities.
- Original cat supplied by Babuni.dev as `Morningex1.jpg`, converted to lossless `/portal-content/BabuniGaming.webp` at its original dimensions without cropping or image edits.

### Changed
- Catalog/search/topic/artwork coverage now includes 45 projects and 23 supplied portal-art assignments. No grid geometry or timing change.


## 2026-10-28 — EnchantVisuals artwork

### Changed
- Assign Babuni.dev’s supplied `EnchantVisuals.webp` to EnchantVisuals, preserving original WebP bytes.


## 2026-10-28 — Buxbrew display name

### Changed
- Rename Buxbrew to Buxbrew Addon at Babuni.dev’s request. Stable ID and character-story entry retained.


## 2026-10-28 — BuxbrewCharge artwork

### Changed
- Assign Babuni.dev’s supplied `BuxbrewCharge.webp` to BuxbrewCharge, preserving original WebP bytes.


## 2026-10-28 — Buxbrew Addon artwork

### Changed
- Assign Babuni.dev’s supplied `BuxbrewAddon.webp` to Buxbrew Addon, preserving original WebP bytes.


## 2026-10-29 — RoarGuild Add-on artwork

### Changed
- Assign Babuni.dev’s supplied `RoarGuildAddon.webp` to RoarGuild Add-on, preserving original bytes. Community Roar Guild retains its separate artwork.


## 2026-10-29 — MeleeStartAttack artwork

### Changed
- Assign Babuni.dev’s supplied `MeleeStartAttack.webp` to MeleeStartAttack, preserving original WebP bytes.


## 2026-10-29 — Babuni Admin rename

### Changed
- Rename Arcanitebrothers to Babuni Admin in the live catalog, menu and activity labels; retain the stable project ID and existing artwork.
- Clarify the Public documentation module: the renamed implementation remains private, so the website continues reading only the existing public documentation edition under its historical name. No private files imported.


## 2026-10-29 — Babuni Admin public repository rename

### Fixed
- Switch the public documentation connection, resource link and ten-document snapshot to `babunidev/babuni.admin-docs`. Regenerated document assets/source URLs use the new canonical repository.
- Remove the old active snapshot key; preserve historical document text, stable project ID and private-implementation exclusion.


## 2026-10-29 — BuxbrewDing artwork

### Changed
- Assign Babuni.dev’s supplied `BuxbrewDing.webp` to BuxbrewDing, preserving original WebP bytes.


## 2026-10-29 — Amazin artwork

### Changed
- Assign Babuni.dev’s supplied `Amazin.webp` to Amazin, preserving original WebP bytes.


## 2026-10-29 — Mighty Morkah artwork

### Changed
- Assign Babuni.dev’s supplied `MightyMorkah.webp` to Mighty Morkah, preserving original WebP bytes.


## 2026-10-29 — Elixior artwork

### Changed
- Assign Babuni.dev’s supplied `Elexior.webp` to the Elixior music project, preserving original WebP bytes.


## 2026-10-29 — Commit-date first spiral

### Added
- Build-time refresh of latest branch-head commit dates from connected public repositories, using public documentation editions for private projects.
- Newest-first initial grid order, with stable catalog-order ties and undated projects afterward; no visitor-time requests or live reshuffling.
- Last-verified public activity cache, explicit refresh warnings/fallback and optional reviewed baseline saving. Normal builds write only ignored generated metadata.

### Fixed
- BABUNI.DEV special tile styling follows its semantic ID rather than whichever project happens to rank first. Tile geometry and animation timings are unchanged.


## 2026-10-29 — Remove Fantasy RPG Assets; GatherMap artwork

### Removed
- Fantasy RPG Assets from the active catalog, menu group, topic data and unresolved-repository map at Babuni.dev’s direction. Historical records retained.

### Changed
- Assign supplied GatherMap.webp to GatherMap, preserving original bytes. Catalog now has 44 projects and 33 supplied portal artworks.


## 2026-10-29 — Shorter project names

### Changed
- Rename Ethera: The Stonewrought to Ethera and Local AI Workstation to Local AI at Babuni.dev’s request. Stable IDs, source connections and artwork retained.


## 2026-10-29 — Remove Fantasy Architecture

### Removed

- Babuni.dev requested removing Fantasy Architecture because it is not a project. AI removed its catalog, menu, topic and unresolved-source entries; 43 projects remain.


## 2026-10-29 — Grimnir portal artwork

### Changed

**Babuni.dev requested:** use the supplied Grimnir.webp for Grimnir. **AI execution:** map the existing stable project ID to `/portal-content/Grimnir.webp`, preserving the supplied WebP bytes and existing round portal mask. This replaces its provisional colored portal; 34 active projects now have supplied artwork. No project identity, source, timing or placement changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture in this pass. Original artwork is retained without re-encoding.


## 2026-10-29 — ROARSounds portal artwork

### Changed

**Babuni.dev requested:** use the supplied ROARsounds.webp for ROARSounds. **AI execution:** assign it to the existing `roarsounds` identity, replacing its provisional colored portal. Preserve supplied WebP bytes and the round mask; 35 active projects now have supplied artwork. No timing, positioning, source or identity changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates. No browser screenshot taken.


## 2026-10-29 — Worldbuilding and Roar Guild artwork

### Changed

**Babuni.dev supplied:** MorkahjaWorldbuilding.webp and ROAR.webp. **AI interpretation/execution:** assign the first to Morkahja Worldbuilding and replace Roar Guild’s ROARGuild.webp mapping with ROAR.webp. Preserve the former file as historical artwork and keep RoarGuild Add-on’s separate image. Both new WebPs are copied unchanged; 36 active projects now have supplied artwork. No identity, source, timing or positioning changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture in this pass.


## 2026-10-29 — Correct ROAR artwork assignment

### Fixed

**Babuni.dev corrected:** ROAR.webp belongs to ROAR, not Roar Guild, which already had artwork. **AI error and correction:** the previous assignment inferred the wrong project; assign ROAR.webp to stable ID `roar` and restore ROARGuild.webp to `roar-guild-and-community`. RoarGuild Add-on retains its separate artwork. Earlier entry records the superseded mistake. There are now 37 active artwork assignments. No image bytes or interaction behavior changed. **Verification:** distinct artwork regression assertions, content validation and static production build run before publication with cached activity dates; no browser screenshot taken.


## 2026-10-29 — ROARRunlimited artwork

### Changed

**Babuni.dev supplied:** RoarUnlimited.webp. **AI execution:** assign the unchanged WebP to the existing ROARRunlimited project (`roarrunlimited`), replacing its provisional colored portal and retaining the round mask. There are now 38 active artwork assignments. Other ROAR-family mappings, labels, timing and placement remain unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — ROARemoteTrigger artwork

### Changed

**Babuni.dev supplied:** ROARRemoteTrigger.webp. **AI execution:** map the unchanged supplied WebP to the existing `roaremotetrigger` project, replacing its provisional colored portal with the existing round mask. There are now 39 active artwork assignments. Existing labels, other ROAR-family artwork, source mappings, timing and placement are preserved. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser screenshot taken.


## 2026-10-29 — Remove Analubia

### Removed

**Babuni.dev decided:** remove Analubia to focus this portfolio on their own current projects; they described it as a past corporate collaboration and expressed uncertainty about present ownership. This is the human’s scope decision, not an independently verified ownership claim. **AI execution:** remove its active catalog, menu, topics and unresolved source mapping; preserve historical records and external projects. There are now 42 projects, 35 connected public sources and six needing repositories. No motion or layout changes. **Verification:** full tests, content validation and static production build run before publication using cached activity dates; no browser capture or source refresh.


## 2026-10-29 — LootFeed artwork

### Changed

**Babuni.dev supplied:** LootFeed.webp. **AI execution:** assign the unchanged supplied WebP to stable project ID `lootfeed`, replacing its provisional colored portal within the existing round mask. There are now 40 active artwork assignments. No project labels, source connections, timing or placement changed. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — Rocket Game 42 artwork

### Changed

**Babuni.dev supplied:** Rocketgame42.webp. **AI execution:** assign the unchanged supplied WebP to stable project ID `rocket-game-42`, replacing its provisional colored portal within the existing round mask. There are now 41 active artwork assignments. Project identity, source, timing and placement are unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — GroupBuffToggle artwork

### Changed

**Babuni.dev supplied:** GroupBuff.webp. **AI execution:** assign the unchanged supplied WebP to the existing GroupBuffToggle project (`groupbufftoggle`), replacing its provisional colored portal within the existing round mask. All 42 current projects now have supplied portal artwork. Project names, source mappings, timing and placement are unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — 512-pixel portal publishing assets

### Changed

**Babuni.dev requested:** make all portal images smaller, suggesting 512 × 512. **AI implementation:** resize all 42 active portal WebPs to 512 × 512 with Lanczos resampling and WebP quality 85, preserving composition and transparency; update renderer intrinsic dimensions. This supersedes earlier byte-preservation rules for these published versions. Originals remain in Git history and in the local non-public `image-originals/portal-artwork-before-512-2026-10-29/` archive with a SHA-256 manifest. No artwork redesign, crop, portal size or animation changes. **Alternatives:** 384-pixel trial was smaller, but 512 follows the human’s chosen resolution and retains more detail. Total active portal bytes: 20,404,098 → 2,843,518 (86.1% reduction); largest 113,292 bytes. Gallery/verification images and favicon are outside this portal-only change. Import tooling still copies supplied files unchanged; intentional publishing optimization is separate. **Verification:** decoded all 42 WebPs and confirmed exact 512 × 512 dimensions; visually inspected a temporary contact sheet (not a browser capture); added a 150 KiB per-portal regression budget. Full tests, content validation and static production build run before publication with cached activity dates. No browser performance measurement claimed.


## 2026-10-29 — First Babuni Gaming video embed

### Added

**Babuni.dev supplied:** YouTube video `9fnC1ZI1iSY`, described as the first published stream test/showcase (not the first recording), with quiet microphone audio. **AI execution:** add a fourth Babuni Gaming module, Videos, using the existing click-to-load `youtube-nocookie.com` embed renderer and a descriptive label, not an invented official title. Other videos can join this collection later. Playback is served by YouTube; no recording is copied into the site and existing BABUNI.DEV local clips remain unchanged. Existing renderer requires Load video before creating the external player. **Verification:** content regression coverage, full tests, content validation and static production build run before publication with cached activity dates. YouTube page retrieval failed; official title, playback and embedding permission are not verified and require a live playback check. No browser screenshot taken.


## 2026-10-29 — Second Babuni Gaming video

### Added

**Babuni.dev supplied:** YouTube video `B2pMsZPQfCc` as the second published video, with microphone audio still very quiet but acceptable to publish. **AI execution:** append it after the first recording in the existing Videos collection; update collection context to describe both videos. Labels are descriptive, not verified official titles. Existing click-to-load YouTube embeds handle playback; no local video copy or timing/layout changes. **Verification:** ordered collection regression assertions, content validation and static production build run before publication using cached activity dates. YouTube playback and embedding permission remain unverified; no browser capture taken.


## 2026-10-29 — Visible embedded video previews

### Changed

**Babuni.dev requested:** visible large video previews in modules, the big bloom and reader instead of empty Load video buttons, with the ability to play directly. **AI implementation:** replace the extra load button with a lazy embedded player using the existing approved-host validation, privacy-enhanced YouTube URL and referrer policy. Put the first player above preview text in small/big modules and remove the big-card iframe height cap; the reader shows all collection players at full content width and 16:9. Native hosted clips retain their existing behavior. **Trade-off:** embedded previews may contact the video provider when visible, before playback; this supersedes the prior click-before-player approach. AI keeps playback user initiated to avoid simultaneous audio from multiple modules; no autoplay loop is introduced. Playback controls work inside the embed without opening another bloom. **Verification:** all 32 test files, content validation and static production build passed, including lazy iframe creation and rejection of unsafe hosts. No live browser playback or YouTube availability verified, and no browser screenshot taken.


## 2026-10-29 — Mighty Morkah video collection

### Added

**Babuni.dev requested:** embed the Mighty Morkah channel’s videos using the same visible player previews. **AI execution:** add one Videos module with all ten video titles and watch IDs visible on the channel’s Videos page, in its displayed latest-first order. Preserve historical wording and WIP labels. Existing renderer shows the first player in small/big bloom and all ten lazy player embeds in the reader; playback remains user initiated. YouTube serves the media, with no copied video files. Existing overview and profile links remain. **Verification:** direct browser inspection of `https://www.youtube.com/@MightyMorkah/videos` found ten video entries (channel currently displays Morkah); search/page-fetch tools failed before browser fallback succeeded. No individual playback or embedding permission verified. Collection tests, full regression suite, content validation and static build run before publication with cached activity dates. No browser screenshot taken.


## 2026-10-29 — Matching video frames

### Changed

**Babuni.dev requested:** frame video embeds like their surrounding bloom modules. **AI execution:** wrap supported players in a shared video-frame element with the module’s 2-pixel muted-gold border, 5-pixel dark inner band and shadow. The frame is inside the available content width, with no overlay intercepting player controls; applies to embedded and native videos in small bloom, big bloom and reader. Player aspect ratio and playback behavior remain unchanged. No source or media changes. **Verification:** all 32 test files, content validation and static build passed. Initial DOM test caught use of a property missing from its lightweight DOM fixture; AI used the equivalent children collection and reran successfully. No browser screenshot or visual browser acceptance performed in this pass.


## 2026-10-29 — Selected module quarter overlay

### Fixed

**Babuni.dev corrected:** selected big-bloom content should continue behind the portal tile, with only the bottom-left quarter covered and the right side visible. **AI diagnosis/execution:** remove the selected-card-only half-height cap on `.bloom-preview-content`; use the same full-height scrollable content region as other big cards. The actual anchor tile remains one grid cell over the lower-left quarter of the existing 2 × 2 module. No tile or module repositioning, resizing, timing or media changes. **Verification:** full regression suite, content validation and static build run before publication. Existing geometry tests cover the quarter anchor and vacancies; no live browser visual acceptance or screenshot taken in this pass.


## 2026-10-29 — Keep incoming identities through shift commit

### Fixed

**Babuni.dev reported:** rare identity changes immediately after the first or second startup shift, especially the last incoming tile, suspected after project removals. **AI investigation:** 400 ordinary simulated startup rounds preserved identities. Adding intermediate viewport syncs in which an incoming source briefly entered and left the visible set reproduced a first-round swap with 42 projects and three fillers (seed 0, expected index 1 became 40). This confirms a failure path, not a browser reproduction of the human’s exact incident. **AI implementation:** keep staged entrance sources retained and protected through intermediate syncs; explicitly release reservations only after resident settlement, history commit and final placement sync. Previously the first sync seeing an entrance released it, allowing later syncs to deduplicate/reassign it before completion. No catalog, duplicate policy, shift tempo, geometry or DOM transfer behavior changed. **Alternatives:** avoid padding the catalog or suppressing all deduplication; fix reservation lifetime at the shift boundary. **Verification:** new integrated placement/shift/resident test covers 400 startup rounds with intermediate syncs and all landed identities. The failing simulation passes after the fix; all 33 test files, content validation and static build passed. No sustained browser reproduction or screenshot captured; human startup acceptance remains open.


## 2026-10-29 — Body-first documentation and newest-first logs

### Changed

**Babuni.dev requested:** move opening authorship, source, version, target, primary-file and verification facts to the end, and show newest changelog/development-journal entries first so modules lead with meaningful content. **AI interpretation/implementation:** add a deterministic Markdown presentation transform at document preparation, shared by repository modules and generated reader assets. Preserve original imported snapshots and upstream repositories; publish a reordered reading copy. Recognized leading labelled facts/lists/tables move intact into a final Document information section. Narrative text, safety notices inside the body, links and nested Markdown remain intact. Only log paths are date-sorted: complete sibling sections move with their subsections, dated entries sort newest first, same-day ties keep source order, undated sections keep their slots. ISO and English month dates are supported; omitted years are inferred only from an unambiguous sibling year. Unreleased entries sort first. No dates or chronology are invented for version-only or undated headings. **Alternatives:** avoid editing dozens of upstream repositories or deleting metadata; use one presentation layer for small previews, big intros and reader text. **Verification:** added metadata/preview, nested log/fence, month-date and ambiguous-year tests; all imported source documents pass a non-whitespace character preservation comparison. Existing exact-body tests now compare the presentation copy. Full regression suite, content validation and static build run before publication with cached activity dates; no source sync, browser capture or manual document-by-document editorial acceptance claimed. Limitations: unrecognized narrative-shaped facts and ambiguous dates retain their original position.


## 2026-10-29 — Larger reader and footer stripe

### Changed

**Babuni.dev requested:** enlarge the reader to around 70% of available space and vertically from the header to a new thin footer, styled like the header at one-third its height. **AI interpretation/execution:** use 70vw reader width on desktop and full height between the persistent header and decorative footer. Preserve the existing edge-to-edge mobile reader and its bottom dismissal gap. Add an empty, noninteractive footer stripe with matching header background/border, height derived from one third of the current header. Move and restore both header and stripe with the modal so they remain visible at all four depths. Keep desktop outside-click margins, reader scrolling and opening/closing animations. Text retains its readable line-length limit. **Verification:** full regression suite, content validation and static production build run before publication using cached activity dates. No browser screenshot or visual acceptance performed in this pass.


## 2026-10-29 — Warmer and larger typography

### Changed

**Babuni.dev requested:** larger project titles, with short names larger within the same width, slightly larger bloom text (especially small bloom), and a friendly warm palette like the repository links with readable matching backgrounds. **AI implementation:** length-based tile-title scale (short/medium/long) within the common 89% title width; increase small headings/body including the mobile override, make a smaller increase to big-bloom typography, and raise reader body text from 17 to 18px. Use warm cream/gold headings and body text on charcoal-brown bloom/reader backgrounds. Captions and secondary bloom text grow slightly. Artwork, tile/module dimensions, geometry and animation timing are unchanged; larger content continues to use existing internal scrolling. **Alternatives:** use three deterministic name-length scales rather than measuring text during grid animation; no new font dependency or per-frame layout work. **Verification:** full regression suite, content validation and static build run before publication using cached activity dates. No browser screenshot or visual/device acceptance performed in this pass.


## 2026-10-29 — Physical acceptance and release-readiness audit

### Changed

**Babuni.dev confirmed:** thorough testing on two physical devices, responsive phone/laptop/wide-desktop coverage, satisfying keyboard and reduced-motion alternatives, topic interactions, fullscreen and many-hour sessions; accept milestones 1–4 and the neutral stone/portal design. Record this as human evidence, not new AI hardware verification. Content remains living WIP; owner project publishing toggles remain needed, and future performance review can follow later. **AI execution:** update current roadmap checkboxes and status, explicitly label older notes historical, keep optional MDX deferred, and document production/SEO/hosting findings in `docs/RELEASE_READINESS-2026-10-29.md`. **Measured:** production build passed; total artifact 15.20 MiB; one 699,389-byte JS chunk (199,545 gzip / 160,907 Brotli simulated), existing large-chunk warning. Initial HTML has no project headings/links; generated content is interactive and source docs load on demand. **AI proposals:** crawlable static project/document routes, search/share metadata, integrated publishing visibility, then separate VPS hostname/directory/HTTPS configuration and real delivery measurement. These are plans, not implemented features or deployment. No DNS, private content, VPS or existing website changes. Verification: static artifact inspection; full tests/content checks/build run before publication. No new live load-time/FPS/browser/device test claimed.


## 2026-10-29 — Prepare public discovery and production delivery

### Added / Changed

**Babuni.dev authorized:** publish every current catalog project and existing public-source content; implement readable pages, search/share information, sitemap, sensible crawler rules and real links, and investigate the bundle with production caching/compression prepared before weekend hosting. **AI implementation:** add static `/projects/` directory, 42 stable project pages and populated module pages from the same current module/source pipeline (433 HTML URLs total); preserve source links, Markdown safety, authorship, WIP content and date presentation. Add `www.babuni.dev` canonical site identity, per-page titles/descriptions/Open Graph/social images, project CreativeWork data, sitemap and robots.txt. Real project-directory link is in Projects menu, with a no-JavaScript home fallback. No private repositories or unconnected account inventory imported.

**Bundle change:** generate 42 per-project JSON collections and fetch only a selected project, cached with deduplicated pending requests and retry after failure. Start fetching alongside the existing shift/centering procedure; a still-loading selected tile retains busy feedback and stale completions cannot reopen a closed/different selection. Keep the original motion, module content volume and source documents. Initial JS reduced from the audited 683 KiB / 195 KiB gzip to approximately 118 KiB / 37 KiB gzip; the 500 kB warning disappears without raising the warning limit. These are artifact/compression estimates, not internet transfer timings.

**Alternatives and boundaries:** use real, equally accessible readable pages rather than hidden keyword text or bot-only rendering; preserve the interactive grid as the main experience. All current projects are public by explicit human direction; a future publishing toggle remains optional work. Prepare a separate Nginx configuration and deployment guide with gzip, correct cache lifetimes and real 404s; do not change VPS/DNS/HTTPS before the agreed weekend or disturb arcanitebrothers.com. Actual HTTPS, gzip/cache headers, renewals, internet timings and search-account submissions remain open. No special AI file is needed for Google AI search; crawlable text and links are the foundation, without guaranteed indexing.

**Verification:** full tests/content checks/build plus sitemap/metadata/internal-link validation run before publication. Production browser preview confirmed LootFeed readable page, 42-project menu, normal shift-wait feedback, fetched eight-module small bloom, eleven-module big bloom and Overview reader with no browser errors. Two genuine browser screenshots archived as WebP in Visual documentation; physical acceptance remains attributed to Babuni.dev, not this browser check. Nginx configuration is prepared only: no local Nginx executable, live syntax test or hosting installation claimed.


## 2026-10-30 — Keep readable pages secondary

### Removed

**Babuni.dev feedback:** the separate readable pages feel unattractive and do not need a Browse project pages link in the grid menu; asks how sources update and why the preview connection fails. **AI execution:** remove only that menu link, keeping the approved grid and blooms as the ordinary experience. Readable URLs, sitemap and useful no-JavaScript fallback remain publicly available to people and crawlers alike; they are not bot-only or private pages. No page redesign is claimed. Both readable pages and blooms use the same curated data and revision-pinned public snapshots, regenerated during content preparation/build; upstream document changes require a deliberate content sync, whereas commit-date refresh is separate. **Connection diagnosis:** 4326 was the temporary production preview deliberately stopped after verification; the regular local development server is on 4321. **Verification:** direct local HTTP checks, content validation, static build and canonical/internal-link checks run before publication; no browser screenshot taken for this menu-only removal. No DNS/VPS change or source snapshot refresh.


## 2026-10-30 — Golden shift status in the header

### Changed

**Babuni.dev requested:** emphasize Rows/Columns are shifting and Waiting for shift to finish with a warm golden glow like the selected waiting tile, and clarify that opening waits for the shift. **AI execution:** centralize header presentation, add a static gold text glow for those two status families, and append the wait explanation to autonomous-shift messages. All direct selection waiting/centering updates use the same presenter so the glow clears for ordinary exploration, reading and centering. Existing tile feedback, 4.4-second shift tempo and opening sequence are unchanged; no extra animation is introduced, including for reduced motion. **Verification:** targeted status tests, full regression suite, content validation, static build and public-link checks run before publication with cached activity dates. No browser screenshot taken in this pass; visual acceptance remains with Babuni.dev.


## 2026-10-30 — Launch-readiness and server-access audit

### Changed

**Babuni.dev asked:** check remaining launch gaps and explain direct agent/server access versus repeated manual server pulls/builds. **AI audit:** current source is clean; 37 test files, content validation, static production build and all 430 public URL/link checks passed. Current initial JS is about 120 KiB raw / 38 KiB gzip. Production dependency registry audit reported zero known advisories, not a complete security guarantee. No new browser/device or live VPS/load measurement performed. **Result:** code is ready for deployment preparation; SSH access, server-specific Nginx validation, DNS, HTTPS/renewal and live smoke/header/loading checks remain. Current CI tests/builds but does not deploy. **AI recommendation:** dedicated SSH deployment account and key, versioned static release upload and rollback, followed optionally by a manually triggered GitHub deployment workflow. These access/automation proposals are not configured or authorized as completed work. Existing Arcanite Brothers remains untouched. The local `.ssh` directory has no private key; no SSH session, key creation, new permissions or server change attempted. Update `deploy/README.md` with these distinctions and the current 41-project catalog count. Content curation and future visibility UI are not launch blockers for the already approved public catalog.


## 2026-10-31 — ActionEmotes #1 identity and public-source update

### Changed

**Babuni.dev confirmed:** Buxbrew Charge is now ActionEmotes #1 and its public repository is `babunidev/ActionEmotes-1`; import its added documentation into the portfolio. **AI verification/execution:** verify public visibility and main branch, import only this project’s ten standard documents at `bb9bac59c88db3f05f824519eaaf2e37cb780e59`, replace the retired snapshot/source key, and update the display name, repository mapping and source-based action/emote summary/topics. Stable ID `buxbrewcharge`, existing public page paths and `BuxbrewCharge.webp` artwork remain, avoiding duplicate tiles or broken stable URLs. Refresh this repository’s verified commit metadata for the opening chronology and regenerate the connection report. Other repository snapshots are not refreshed. **Source limitation:** the README still describes the rename as proposed and the repository as retaining the former name; preserve its imported wording as source evidence while using the human-confirmed current identity in portfolio labels/links. Addon files/runtime behavior are not changed or tested. **Verification:** rename/source/artwork regression coverage, full tests, content validation, static build and generated page/link checks run before publication. No browser screenshot, VPS or DNS changes.


## 2026-10-31 — Import Action Emotes #1 final documentation baseline

### Changed

**Babuni.dev supplied:** merged ActionEmotes-1 PR #1 and final commit `e475a45108753c9eda8de1e774e2ba95058d65c0`, requesting their revised documentation and outstanding `BuxbreCharge.toc` installation concern appear on the website. **AI verification/execution:** verify PR #1 is merged at that exact commit and publicly fetch all ten standard documents, replacing only this project’s snapshot. Its first-person history and documentation baseline now feed blooms/readable pages/readers; the prior proposed-rename wording is resolved by the new upstream README. Update verified activity metadata and add repository/review/commit links to the existing Project source module, explicitly stating that the historical filename remains unmodified and needs an installation check. Preserve stable project identity/artwork and all other repository snapshots. **Verification:** regression coverage, content validation, static build and all public page/link checks run before publication. No addon installation, in-game or filename change, browser screenshot, VPS or DNS action claimed.

## 2026-10-31 — Topic variety and actual public project sources

### Changed
- Every project has nine curated keywords; each bubble exploration samples three distinct labels and randomizes their positions. WoW add-ons always include exactly one “World of Warcraft add-on” cue alongside two sampled keywords.
- Newly public Morkahja, MorkahjaWorld and Babuni Admin now supply their actual standard documentation, replacing documentation-only editions. Their Decisions and Development journals record Babuni.dev’s open-development decision. Ethera retains its public documentation edition while its implementation remains private.
- Bubble reveal timing, motion, placement and unrelated-shift persistence remain as previously implemented.

## 2026-11-01

### Added
- Restored GuildChatBridge (formerly withdrawn GuildChatAI) with its actual public source, ten revised documentation modules, WoW menu entry and nine-keyword bubble pool. Its paused status and missing autonomous AI bridge are explicit; original stable identity is retained.

## 2026-11-01 — Activity authentication and production freshness

### Fixed
- Local activity refresh can reuse the existing GitHub CLI login; CI explicitly passes its GitHub token to the build. Tokens stay out of saved activity data.
- Production builds require authenticated, fully fresh commit dates and stop on any failed source without replacing activity caches. Offline development remains available.
- Activity errors distinguish primary rate-limit exhaustion and report reset/retry hints when GitHub supplies them.

## 2026-11-01

### Added
- Connected Babuni.dev’s supplied GuildChatBridge.webp to the existing GuildChatBridge project, replacing its colored portal fallback. Optimized the 1254×1254 source to the established 512×512 WebP delivery size.

## 2026-11-01

### Changed
- Replaced Amazin’s displayed name and public source with StealthEmotes, preserving its existing tile ID and artwork. Imported the renamed repository’s standard documents and clarified unchanged historical addon identifiers.

## 2026-11-01

### Changed
- Replaced BuxbrewDing’s display name and source with LevelUpAnnouncer, preserving the stable tile ID and existing art. Imported its standard documents and replaced the unknown-purpose summary/keywords with repository-backed level-up announcement information.

## 2026-11-01

### Changed
- Renamed the BuxbrewResist portfolio entry to ResistInsight and connected its new public source and ten standard documents. Existing identity/artwork remain. Summary and nine keywords now reflect its on-hold status and relationship to ResistForever.

## 2026-11-01

### Changed
- Renamed Buxbrew Addon to ActionEmotes #2 and connected the new repository and ten source documents. Stable identity/artwork remain; its summary and nine keywords now describe the source-backed action-slot roleplay emotes.

## 2026-11-01

### Changed
- Renamed the ROAR tile to Battle Emotes Legacy and connected its new public repository and ten standard documents. Stable identity and ROAR.webp remain; the separate ROARR project is unaffected.

## 2026-11-01

### Changed
- Renamed ROARR to Battle Emotes and connected its renamed public repository and ten standard documents. Existing identity/ROARR.webp remain; Battle Emotes Legacy keeps its separate source and art. Updated the source notes and nine topic keywords.

## 2026-11-01

### Changed
- Renamed ROARRunlimited to MultiActionEmotes and connected its renamed repository and ten standard documents. Existing identity and RoarUnlimited.webp remain; the nine keywords describe its independent multi-slot emote configurations.

## 2026-11-01

### Changed
- Connected RoarGuild Add-on to the renamed RoarGuildAddon repository and refreshed its ten standard documents. Existing title, tile identity and artwork remain; the guild community stays separate. Summary/keywords now reflect the current documented addon scope.

## 2026-11-01

### Changed
- Renamed ROARSounds to RoarSoundEffects and connected its renamed public repository and ten standard documents. Existing tile identity and ROARsounds.webp remain; summary and nine keywords describe the documented game-sound playback scope.

## 2026-11-01

### Changed
- Renamed ROARemoteTrigger to EmoteTrigger and connected its renamed public repository and ten standard documents. Existing artwork and identity remain; summary and nine keywords reflect its Wrath-targeted emote/profile scope.

## 2026-11-01

### Changed
- Replaced the intermediate EmoteTrigger name/source with Roar Guild Addon Wrath and RoarGuildAddonWrath. Refreshed its ten standard documents while preserving stable identity, artwork and the separate non-Wrath guild addon.

## 2026-11-01

### Fixed
- Removed the unconditional “Opening waits until the shift finishes” addition from ordinary row/column shift messages. Genuine queued open/close/depth-change waits keep their existing message and emphasis.

## 2026-11-01 — Documentation editorial review

### Changed
- Reworked `README.md` as a concise project introduction, with dated release status, development commands, and a navigable documentation index.
- Refocused `CONCEPT.md` on the creative vision, preserving the toy-box and grid-native bloom design while identifying superseded layout decisions.
- Reconciled `ROADMAP.md` release checkboxes with the 31 October deployment evidence recorded in the development journal. Live-browser performance and external indexing checks remain open.
- Clarified creative-first narrative, human–AI attribution, and evidence standards in `AGENTS.md`, `.chatgpt/PROJECT_INSTRUCTIONS.md`, `docs/AI_COLLABORATION.md`, and the development journal introduction.
- Refined this changelog's editorial guidance and terminology without changing application code, website content, or historical implementation claims. No build or runtime test was performed as part of this documentation review.


## 2026-11-01 — Saturated grid entrance identity continuity

### Fixed
- Corrected entrance staging when all 42 project identities and three neutral filler identities are already visible. An incoming tile now inherits a uniquely departing identity instead of introducing a persistent duplicate of another visible project.
- Preserve the departing and incoming tiles' labels, portals and tint during the 4.4-second movement; no shift timing, geometry, bloom or project catalog changes.
- Added exact-capacity regression cases for both axes, both directions, and opposite-moving lines. Automated CI and live-browser confirmation are reported separately.

## 2026-11-01 — Buxbrew character-story document collections

### Added
- Connected the existing Buxbrew character-story tile to public `babunidev/BuxbrewCharacterStory` without changing its stable ID, grid placement or portal artwork.
- Added nine folder-index modules: Assets, Character, Docs, Family, Journal, Lore, Places, Relationships and Stories. Each lists the public files it contains; Markdown opens within the existing reader and returns to the same folder list.
- Imported 40 Markdown documents from a verified public commit, including four root writing/canon references under Docs. The Assets module shows the three currently empty media subdirectories without inventing files.
- Extended exact-revision source syncing, local-only document assets, safe URL checks, source coverage and regression tests. Existing small-bloom limits and big-bloom layout are unchanged.

## 2026-11-01 — AmberbrewStory repository rename

### Changed
- Updated the existing Buxbrew character-story tile's repository mapping from `babunidev/BuxbrewCharacterStory` to `babunidev/AmberbrewStory`.
- Retained the same pinned 40 Markdown documents, original project ID, nine folder-index modules and portal artwork; generated document URLs and source links now use the canonical repository name.
- Updated the repository coverage report, source validators and rename regression tests. No character canon, grid shifting or bloom behavior changed.

## 2026-11-01 — Website project renamed to Amberbrew Story

- Renamed the existing `buxbrew-character-story` project display name from **Buxbrew — character story** to **Amberbrew Story**, matching the public `babunidev/AmberbrewStory` repository.
- Updated the portal topic label and generated repository coverage report. The project retains its stable ID, portal artwork, folder modules, Markdown source snapshots and grid behavior; no second project was introduced.
- Added a catalog regression test for the public display name and retained identity.

## 2026-11-01 — Complete Amberbrew Story website identity rename

- Replaced the internal project ID `buxbrew-character-story` with `amberbrew-story` in the existing project entry, source connection, menu group and keyword pool, alongside the already updated **Amberbrew Story** display name.
- Preserved its catalog order, original portal artwork, pinned 40 Markdown documents, nine folder-index modules and existing bloom/shift logic.
- Updated repository report generation and strengthened rename tests. The generated public project route and on-demand module asset now use the new ID.


## 2026-11-08 — ROARguild portfolio connection

- Connected the stable Roar Guild community project to the public `babunidev/ROARguild` repository, keeping it separate from the Roar Guild Add-on project.
- Added a pinned public snapshot of twelve selected documents, including the concept, guild working documents, Sunday road-bonfire idea, and Oracle design.
- Extended the existing repository allowlist and on-demand document reader for these project-specific paths. No live GitHub fetching was added to the visitor-facing website.
- Local website build, tests, and browser review remain pending.

## 2026-11-13 — License and rights

- Established MIT for original website software, with branding/assets excluded and updated repository documentation to explain the permission boundary.
- Preserved third-party authorship and external assets' separate terms. No gameplay or runtime verification is claimed.
