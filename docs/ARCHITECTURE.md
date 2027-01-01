# Technical Architecture

**Reference status: 1 November 2026.** The repository uses Astro 7, TypeScript/native browser DOM modules, a recycled living grid, grid-native blooms, dedicated readers and repository-backed content snapshots. Milestones 1–4 received creative acceptance on 29 October. The development journal records an initial VPS release, public HTTPS checks and certificate-renewal tests on 31 October; these do not prove that later `main` changes are deployed or that live-browser performance has been measured.

**How to read this document:** The architecture overview and responsibilities describe current design boundaries. Much of the dated material below records the state of **earlier prototypes**, including work since superseded. Statements such as “not implemented” or “still pending” inside those historical sections apply to their original checkpoints, not automatically to today's repository. Check the present code and [changelog](../CHANGELOG.md) before treating an old note as current. The [concept](CONCEPT.md) explains creative purpose; [design](DESIGN.md) defines interaction; [decisions](DECISIONS.md) tracks choices; the [journal](DEVLOG.md) preserves implementation and verification history.

## Optional aggregate visitor statistics — 2026-12-14

The static site remains static. A separate loopback-only Python/SQLite service accepts a small allowlisted event and increments one daily aggregate; a dedicated Nginx location proxies the endpoint without access logs or browser-identifying headers. No public read API is provided. The browser sends events only when built with PUBLIC_VISITOR_STATISTICS=true. Production enablement is an explicit operator task; see [visitor statistics](VISITOR_STATISTICS.md).

## Responsibilities

- **Astro:** routing, layout shell, static content generation, HTML metadata, deployable build.
- **TypeScript interactive engine:** grid coordinates, viewport sizing, drag, shifting, wrap/recycling, selection, cell reservation, and preload scheduling.
- **UI rendering:** Native DOM controllers render the grid and blooms; Svelte was an early candidate and is not used.
- **Content:** Reviewed JSON definitions and imported Markdown snapshots; build scripts produce per-project module assets and public readable pages. Full documents load on demand in the interactive reader. MDX is not installed.
- **GitHub:** Primary source repository on `main`; GitHub Actions runs automated test and build checks. Imported public repositories require deliberate source synchronization and review.
- **VPS:** A static release was installed on a separate Nginx site on the shared VPS in October 2026, with public HTTPS, redirect and limited delivery checks recorded. Hosting status and the deployed revision must be verified separately from repository state.

## Data identity vs render identity

A project has one immutable content ID. A rendered tile is one *instance* pointing at that ID. Instance position, wrapping and entrance animation must not modify project data. This avoids duplicate projects, broken selection or content fetches when copies appear.

**Historical conceptual model (not a literal assertion about the current code's type names):**
- ProjectRecord { id, title, portalAsset, tags, infoPoints, modules }
- TileInstance { instanceId, projectId, gridX, gridY, renderX, renderY }
- GridState { cameraOffset, shiftPhase, activeInstanceId, interactionMode }
- BloomReservation { anchorInstanceId, occupiedCells, displacedInstances }
- AssetScheduler { visibleCells, nearBufferCells, queuedAssets, inFlightAssets }

## Historical implementation and design experiments

The sections below retain the technical reasoning and verification context of successive iterations. They are **historical snapshots**, not an exhaustive specification of the current code. Earlier tests, timing values, identity-allocation rules and installation status may have been superseded. Do not silently erase them or use them as the basis for an unverified current-state claim.

### Center-first geometry and reusable tile pool — initial implementation

The mechanical grid is now represented in `src/lib/grid-math.ts`, `src/scripts/grid.ts`, and `src/pages/index.astro`. Initial isolated Chromium previews and geometry tests have been run; autonomous row/column movement, blooms, and real content have not been implemented.

For viewport width W, height H and tile size T, use origin `(W/2-T/2, H/2-T/2)`. Add free pointer-pan offset `(dx,dy)`; logical cell `(c,r)` has top-left pixel position `(originX+c*T, originY+r*T)`. Thus logical cell (0,0) is initially perfectly centered in the full viewport (including the area behind the overlaid header), then moves freely with dragging.

For buffer b=2 cells, compute `firstColumn=floor((-b*T-originX)/T)` and `firstRow=floor((-b*T-originY)/T)`. Pool dimensions use `ceil(W/T)+2*b+2` columns and the equivalent row formula. Track the first visible logical coordinates and circular slot heads; reuse tile DOM instances that leave the buffer by moving them to the entering edge and repopulating only those slots. The whole layer is translated with `translate3d` during pointer movement. Pool dimensions are rebuilt on viewport resize. Placeholder project assignment is a deterministic demo mapping, not a permanent project content identity.

## Infinite grid and shifts

Use logical, potentially unbounded 2D coordinates; calculate the visible window with extra rows and columns. Use modulo arithmetic to map repeating logical positions to a finite source arrangement. Reuse rendered instances when they are fully outside the overscan window.

A naive repeated fixed matrix can put duplicates beside one another. A stable seeded distribution or permutation can space repeated projects more organically while preserving consistent locations during a visit.

Line shifts are distinct from camera movement. Test how row/column translations interact with modulo wrapping, identity, ongoing animations, and reserved bloom cells. Avoid reparenting DOM nodes or rebinding project IDs mid-interaction.

## Progressive loading

Initial order: shell and central project metadata → central portal image → neighboring visible tiles outward → 1–2 offscreen buffer bands → large project media on demand. Fetch/cache small metadata separately from heavyweight images and video. Prioritize anticipated motion direction while avoiding network floods.

Preload only assets needed for a shift before beginning that shift, where reasonable. Use image placeholders when a network failure would otherwise stall motion.

Buffer size and tiling dimensions are **performance hypotheses**, not measured values. Benchmark under representative screens and mobile constraints.

## State boundaries

A simple explicit state machine should govern Grid, SmallBloom, FullBloom, and ModuleDetail. Maintain selected project ID and instance identity distinctly. Detail reading must not also trigger grid drag, global wheel input, or unintended collapse.

Make transitions interruptible and recoverable. Persist optional viewing preferences without treating local state as personal analytics.

## Quality gates

- Unit tests for modular wrap, viewport coverage, line shift eligibility, tile identity, repeat spacing, and bloom cell reservation.
- Browser tests for pointer drag, mobile touch, keyboard, back/escape, media viewers, resizing and reduced motion.
- Build checks, content schema validation, broken-link checking.
- Performance: avoid layout thrash by using transforms; throttle preloading; test cache and network slowdowns.

## Operational security

Never commit private keys, environment secrets, tokens or VPS credentials. Keep deployment credentials in protected CI secrets and use least-privilege actions. No production publishing by an AI agent without a specifically authorized workflow.

**Publication checks (2027-01-01).** `scripts/check-public-text.mjs` looks for credential formats, password assignments and addresses with passwords. It runs before imported documents are stored, in `content:check` on `src/content`, after the build on `dist`, and on the output of a single-document publication. `scripts/check-built-secrets.mjs` remains the separate comparison with configured values. `privateDocumentPath` in `src/lib/repository-content.ts` excludes `docs/private/` from every import and asset mapping.

**Response headers (2027-01-01, prepared).** The page locations in `deploy/nginx-babuni.dev.conf` carry the browser policies. An nginx location with its own `add_header` inherits none from the server block, so the page and 404 locations repeat the complete list, while locations of other applications on the host stay unaffected. Inline scripts differ from page to page, so the content policy allows inline code and restricts origins. A new embed provider must be added to `frame-src`.

## Current known baseline

GitHub `main` now contains the Astro starter (`package.json`, `src/pages/index.astro` and related files) and project documentation, integrated in merge commit `5902121`. Babuni.dev reported Node.js 24.18.0, npm 11.16.0 and the Astro 7.4.2 local dev server working. The starter displays an Astro heading; no grid implementation exists. An independent source-snapshot build against `ea90117` passed on 2026-10-26 using Node.js 24.22.1 and npm 11.9.0. Dependencies were installed with lifecycle scripts disabled. Browser behavior and dedicated type checking were not verified; see [foundation review](REVIEW-2026-10-26.md).

## Autonomous line-shift prototype

`src/lib/grid-shifts.ts` implements pure, seed-testable dice and initiative planning plus `sourceCell`, a reverse-history resolver. Each completed shift is recorded by axis, infinite logical line coordinate, and ±1 direction. Resolving events in reverse order identifies a tile's original project so alternating horizontal and vertical shifts preserve content identity.

`src/scripts/grid.ts` uses CSS transforms to move an entire row or column of rendered tile elements by exactly one tile width over a provisional 4.4 seconds. At completion the grid history is updated and the finite rendering pool is repopulated at its resting coordinates. The renderer suspends animation progress during active dragging or when the browser tab is hidden, and skips automatic shifts under the reduced-motion preference.

**Known prototype limitation:** The event history grows over time and `sourceCell` scans it linearly. This is a readable first implementation, not yet bounded for very long sessions. Future optimization should retain stable project locations and correct ordering across perpendicular shifts. Collision/deferral for selected project blooms remains unimplemented because blooms do not yet exist.

## Manual motion controller and shift concurrency refinement — 2026-10-26

The new pure controller in `src/lib/grid-controls.ts` maintains a bounded pointer lead and velocities for both pointer and keyboard movement. Its `stepManualPan` method consumes elapsed frame time, capped at 50 ms per frame to avoid enormous jumps after tab suspension. Keyboard arrows set a normalized direction rather than moving a fixed distance for each keydown; a single requestAnimationFrame loop applies small camera deltas, including brief key deceleration. Pointer dragging queues deltas into a capped backlog, accelerates toward a tunable maximum, and stops without chasing old cursor positions when released.

The grid renderer now defers/preserves autonomous shifts while a pointer is held or keyboard movement is active, then resumes after the manual movement settles. `planShiftRound` still rolls for every eligible line and records the full initiative/dice results, but selects only the first winning line for each direction. This limits simultaneous movement to two opposite-moving rows or columns at most.

Prototype control constants (CSS px/s, px/s², and CSS px) are located together in `PAN_TUNING`; their exact values are experimental. The performance and continuity of long sessions, the committed Astro build, and physical touch devices require further verification.

## Visibility-aware spiral project placement — implemented prototype, 2026-10-26

**Separation of concerns:** `src/lib/grid-math.ts` and the finite `TileSlot` pool recycle **DOM nodes** for performance. `src/lib/project-placement.ts` instead manages **project identity reservations** within the currently visible and near-visible logical tiles. The earlier `demoProjectIndex` coordinate hash is no longer used to assign rendered projects (the legacy helper remains for its historical geometry test).

**Clockwise spiral:** `spiralIndex(c,r)` returns a zero-based ordinal on an unbounded square spiral starting at (0,0), followed by (0,-1), (1,-1), (1,0), (1,1), (0,1), (-1,1), (-1,0), (-1,-1), then (0,-2), continuing outward. At initial load, sort visible source cells by ordinal and allocate project records in this order. The ordered placeholder list has BABUNI.DEV at index zero and numbered sample projects 02–13 thereafter.

**Assignment manager:** `ProjectPlacement.sync(visibleSources,retainedSources)` maintains a map of original source-cell keys to project indices. It removes cells beyond the two-cell overscan band, gives continuing visible cells priority, assigns newly visible cells unused project indices first, and repeats only after visible uniqueness is impossible. Where possible, offscreen-retained project identities are also kept unavailable; if only exactly enough projects exist for the visible viewport, an offscreen ID can be reused before the preferred grace period to avoid screen-visible duplicates. After visible assignments are settled, the two-cell offscreen band is provisionally assigned to prepare content before entrance. The cursor rotates through the actual project list; no empty fallback/filler records are introduced.

**Rendering integration:** `src/scripts/grid.ts` computes intersections between current logical cells and the visible viewport (or its two-tile retention rectangle). Camera pan triggers a reservation sync when the visible grid-cell window changes, rather than on every animation frame; a grid rebuild or completed autonomous shift forces a sync. Because completed shift events remap resident coordinates, calls to `sourceCell` identify the original content source for each current tile. HTML slots only update project title and portal tint when their assigned identity changes. Outer temporary buffer cells can use a provisional spiral display index until they move into the retention region.

**Risks / future work:** A visible tile may need content reassignment on the exact frame it enters view after an offscreen duplicate; test for perceptible pops at fast panning speeds. During a fractional autonomous shift, current screen-visibility calculations use resting logical positions rather than animating transformed bounds, so transitional overlaps warrant integration tests. The previously noted unbounded line-shift history is still a performance risk for long sessions. The permanent project-content schema must replace sample placeholders later.

**Both-edge visibility correction:** A separate `visibleCellBounds` calculation watches the first **and** last partially visible row/column. Watching only the ring-buffer's first coordinate can miss a newly entering right/bottom tile on viewports whose dimensions are not exact multiples of tile size. The renderer now synchronizes assignments when either edge changes. A dedicated unit test reproduces the missed-right-edge scenario, and simulated desktop/mobile panning tests cover both aspect ratios.

## Shift-entry identity reservation — 2026-10-26

The row/column renderer originally committed a `ShiftEvent` before calling `ProjectPlacement.sync` at the end of animation. An offscreen entering tile that held a provisional/duplicate identity could therefore be reassigned at the end, visibly changing its label and tint. The new `ProjectPlacement.stageEntrances` method reserves a conflict-free-at-rest identity for each entering source before the CSS transform begins, using the outgoing opposite-edge source's existing project if necessary. The renderer computes the source coordinates through `sourceCell` and updates incoming buffer nodes before they move. After the event is committed, `sync` should retain these staged identities. Tests cover row/column directions and simultaneous opposite moves. The full browser transition and accelerated camera interruption still require hands-on checks.

## One-time spiral reveal of the initially visible tile faces — 2026-10-26

`src/lib/grid-intro.ts` exports the 373 ms duration, 68 ms stagger and `introSequence`, a pure order function that sorts the initial viewport's logical source coordinates by the project's established center-out clockwise spiral index. `src/scripts/grid.ts` applies numbered CSS delays after its initial `rebuildPool` has populated real project identities; only the tiles intersecting the initial viewport are animated. The animation targets `.tile-face` within the parent `.grid-tile` and uses `@keyframes tile-spawn` in `src/pages/index.astro`. That split prevents overwriting the parent's separate translate3d transform used for manual panning and row/column shifts.

The renderer keeps an `introPlayed` flag and checks actual viewport width/height to ignore redundant initial ResizeObserver notifications. Recycling changes tile positions and data but never reapplies the intro class. The transition is canceled on manual/keyboard movement, reset, actual resize or autonomous line shifts. `animationend` removes the introductory class for completed tiles. JavaScript skips intro when `prefers-reduced-motion` is active; a media change clears any in-flight sequence. There is no fake asynchronous loading and no dependency or media-download precondition.

**Still to test in a real browser:** CSS animations cascade correctly after the initial DOM commit; mobile viewport ordering; interruption without label/color flicker; and the standalone latest shift-entry identity fix.

## Provisional named inventory snapshot in the demo catalog — 2026-10-26

`src/lib/demo-projects.ts` now holds 53 provisional `DemoProject` records from `docs/PROJECT_INVENTORY.md`: stable candidate `id`, `name`, `shortSummary`, inventory `evidence` and temporary `tint`. This is a checked-in data snapshot rather than a live Markdown runtime parser: changing the source inventory later requires reviewing/updating the prototype catalog. Index 0 stays BABUNI.DEV; the other 52 entries follow the inventory's approximate recency order. The existing `ProjectPlacement` algorithm consumes the new `demoProjects.length` and otherwise remains unchanged. No separate production content schema or verified publication state is implied. The renderer attaches candidate ID and summary as DOM data attributes for later interactions and uses a long-title class for wrapping; the temporary grid art is otherwise intact.

The inventory's evidence categories carry differing levels of confidence and must not be converted into claims of release/technical completeness without separately confirming each project. This temporary catalog can later be migrated into the structured records defined in `docs/CONTENT.md`, with provenance, rights and Babuni.dev approval tracked per project. No new assets or external dependencies were introduced.

## One visible portal topic bubble — 2026-10-26

`src/lib/project-topics.ts` carries an explicit, editable lookup of 53 provisional candidate slugs to single short topics, curated from `docs/PROJECT_INVENTORY.md`. The topics are intentionally distinct from the existing `shortSummary` fields in `src/lib/demo-projects.ts` and do not claim verification, release, or promotion. Future text-based keyword extraction should be a curation pipeline that produces reviewed metadata, not uncontrolled text generated live on hover.

The DOM pool renderer (`src/scripts/grid.ts`) now creates a button-shaped `.tile-portal` within each tile face, a separate top `.tile-mark`, and a `.tile-topic` label. `.tile-portal` overrides the parent visual layer's `pointer-events:none`, enabling portal-only hit-testing without making the entire stone intercept input. Hover/focus delegates at the viewport level to show one active label; stationary touch taps use `document.elementFromPoint` after pointer capture has retargeted pointerup to the viewport. The existing pan controls still own primary pointer capture, and movement over a 9px tap threshold is treated as a drag rather than a bubble tap. The presentation targets a `.grid-tile--topic-open` class rather than changing project identity or transforms.

Offscreen buffered `.grid-tile` elements retain `aria-hidden=true` and portal `tabIndex=-1`; visible tiles expose their project button with an accessible name including the topic. Recycling/project reassignment clears the active topic to prevent displaying outdated text. The compact bubble is absolutely positioned inside each tile and has no pointer hit area of its own; CSS transitions are bypassed under the existing reduced-motion rule. The implementation makes no attempt yet at four independent points, automatic teaser cycles, dynamic keyword generation or bloom reservations.

**Pending:** local Node/Astro checks, mouse and real touchscreen integration, focus traversal under shifting/panning, and Babuni.dev judgment of the precise glow and information density.

## Center-first selection and ambient topic teasers — 2026-10-26

`src/lib/grid-focus.ts` holds pure recenter geometry (`panX=-column*tileSize`, `panY=-row*tileSize`), easing, a right-neighbor vacancy rule, and provisional animation/teaser timings. The renderer tracks a selection by original `sourceCell` plus `projectId`, independent of the finite recycled DOM pool. `ProjectPlacement.sync` now accepts an optional pinned source, processed first to prevent mid-pan project identity changes.

The stone face has a separate focusable select button underneath the existing portal button. Normal portal hover/tap reveals the tiny topic; an un-dragged click/tap on the stone selects its source. If a line is moving, selection waits until its event completes. Otherwise the full grid camera interpolates to the selected cell at the screen center in 720 ms. Only then is the rightward contiguous row segment shifted by one tile using transforms; a sibling `.grid-bloom-module` is inserted at the actual vacated adjacent coordinate and displays the provisional project summary. Escape/Close/reselection restores the normal field. Automatic line shifts are suspended while the bloom is active because multi-line collisions with reserved cells remain unimplemented. This bloom displacement is a temporary visual offset, not a persistent source-cell ShiftEvent.

An ambient timer reveals one existing topic marker/label for about 1.7 s at randomized 6.5–10.5 s intervals, conditioned on visibility, inactivity, no active bubble, no selection or shifting, and absence of reduced-motion preference. The UI introduces no network request or keyword generation. Full local suite, visual correctness, touch and focus behavior, and interrupt/reentry cases remain unverified.

The live focused-control check uses CSS `:focus-visible` for project buttons; ordinary pointer/touch focus left behind after a tap does not indefinitely block idle hint scheduling.


## Ambient hint reliability correction — 2026-10-26

`src/lib/grid-focus.ts` now defines a 5000 ms normal interval, 600 ms blocked retry and 1700 ms visibility duration. The renderer stores `nextAmbientAt` and only advances it after successfully displaying a hint. Misses during autonomous shifts/interaction retry shortly without resetting the deadline, eliminating the previous 6.5–10.5-second skip-and-restart behavior. There is no queue of overdue hints.

The candidate filter checks each recycled tile's actual `getBoundingClientRect()` against the viewport's bounding box, applying padding on both sides, extra top space for the site header and extra bottom space for the help panel. A tile must be fully inside these margins; `aria-hidden` alone is insufficient. The focused-control gate uses `:focus-visible` so that keyboard navigation retains precedence, but stale pointer focus and passive viewport focus do not stop ambient feedback. A previous-project-ID preference discourages immediate repetitions. Tests cover timing and full-tile geometry; integrated browser results and phone input remain to be checked.


## Shift-aware selection and live background movement during bloom (2026-10-26)

The first small bloom protects the selected `(column,row)` plus the right-adjacent module cell. New helpers in `src/lib/grid-focus.ts` provide `shiftTouchesSelection`, `shiftAvoidsBloom`, `selectionShiftAction` and `bloomShiftFraction`. `selectionShiftAction` returns **wait** only when an active move touches the selected row, selected column or immediate module column; all other clicks proceed by temporarily pausing the motion while the camera centers.

The scheduler in `src/scripts/grid.ts` no longer stops whenever `selectedChoice` exists. During an actual open bloom, it excludes only the selected row, selected column and module column from the usual `planShiftRound` inputs, leaving other lines eligible with their existing randomness, initiative rules and 4.4-second movement. When a safe previously paused shift is still in progress, it resumes after the bloom's 520 ms opening transition.

The right-hand row displacement means a moving column beyond the module crosses a region with an additional +1 horizontal cell offset. `bloomShiftFraction` supplies a smooth 0→1 offset for the incoming tile and a 1→0 offset for the departing tile while the column moves through the selected row. `paintMovement` combines this with vertical and row shift transforms, preserving both endpoints at the shift-history commit. An `is-autoshifting` CSS class disables bloom-only transform transitions during the active animated shift; otherwise the normal 520 ms bloom entrance/return transitions apply solely to tagged tiles.

The active/pending project is stored by immutable source coordinate and project ID rather than the recycled DOM element. `highlightSelection` prioritizes a queued project so feedback is immediate while an affected line finishes. A close-first selection uses a pending choice during `stopSelection(true,nextChoice)`; the old bloom's row is restored and the next centering begins only after the closing timer. The original source-history allocator and project identity pinning remain unchanged. Browser-level concurrency/transition verification is still required, including line shifts and selection during panning, autofocus and real touch.

**Close-phase refinement:** `stopSelection` captures the previous selected column, pauses any in-progress line motion during the 520 ms bloom close, and interpolates away the residual bloom x-offset while retaining the line's current y-displacement. Once the returning row finishes, a pending selection is started or compatible background motion resumes. Inline transitions are cleared afterward. This prevents an old offset from surviving into the next bloom.


## Three-point portal metadata and bloom-compatible ambient hints (2026-10-26)

The original single-point map remains in `src/lib/project-topics.ts` as the **top** category. The module now also exports `supplementalTopics` with exactly two tentative snippets per 53 candidate IDs; `topicLabelsForProject` returns `{top,left,right}` and `TOPIC_POINTS` defines the supported point names. `chooseAmbientPoint` avoids immediately repeating the previous point and accepts an injectable fraction for pure tests. These arrays are manually curated source snapshots, not automatically verified publication facts.

Each pooled tile in `src/scripts/grid.ts` owns three noninteractive `.tile-mark--{top,left,right}` diamonds and three matching `.tile-topic--{top,left,right}` snippets. They do not introduce new navigation targets or interfere with the existing `.tile-select` stone button and `.tile-portal` button. The renderer updates labels on project reassignment and stores `data-topic-mode="all|top|left|right"` on the selected tile. `src/pages/index.astro` uses that state to either reveal all three on intentional portal discovery or just the chosen point for one ambient hint. The existing CSS no-pointer-events bubbles remain within the tile bounds. A single `activeTopic` still prevents cross-tile topic clutter.

The ambient scheduler no longer automatically blocks when `selectedChoice` and an opened `bloomModule` exist. Instead it waits until the module has `.is-open`, excludes the selected project row (containing the reserved bloom cell), the golden selected tile and slots currently moving in a row/column shift, then applies the existing transformed bounding-box viewport/safe-area test. It retains the previous ~5000 ms cadence, 600 ms blocked retry, 1700 ms display, focus precedence, reduced-motion bypass and one-topic-at-a-time state. The selection, independent shift history, source identity pinning and bloom movement code are not altered.

**Verification remaining:** run Node test suite, Astro production build and browser/device tests for all three markers, incidental hints while a bloom is open, automated shifts, focus/hover/touch, narrow tiles and reduced motion.

## Visual occupancy mapping — 2026-10-26

`src/lib/bloom-geometry.ts` inserts sorted visual vacancies per row (`occupiedCell`) and inverts occupied coordinates (`restingCell`). Small bloom reserves right and below. Rendering selects moving columns after mapping resting slots to occupied cells; x stays constant throughout vertical movement. Each committed ShiftEvent captures its vacancy geometry. `sourceCell` reverses that event in visual space and returns to resting space before reversing earlier events. This keeps semantic source identity independent of both DOM recycling and temporary bloom layout. Entrances use the same inverse mapping. No diagonal interpolation remains.

Expansion conflict checks include whole displaced runs, not just two adjacent columns. Collapse during a running bloom shift completes the event on its original geometry before removing reservations; the camera remains free. Independent shifts remain paused during centering. The scheduler protects both reservation rows and module columns. The generic mapping is tested with a 3×3 vacancy set; full 3×3 scheduling is not implemented. Shift history remains unbounded as before; long-session history compaction is still open.

## Topic overlay stacking — 2026-10-26

CSS in `src/pages/index.astro` raises `.grid-tile--topic-open` to z-index 3 (bloom modules use 2) so transformed neighboring tiles do not obscure outward bubbles. Content-sized bubbles share a bounded reading width rather than a tile-bound width. Left/right transform origins match their bottom-right/bottom-left anchors; the top translates by half its own width and grows from bottom-center. Pointer events remain disabled on bubbles; no geometry or shift scheduling changes. Viewport-edge clipping remains.

## Topic reveal lifecycle — 2026-10-26

`topicRevealPlan` in `project-topics.ts` returns a shuffled permutation with cumulative delays. `showTopic` schedules successive additions to space-separated `data-topic-mode` tokens; CSS token selectors reveal each matching marker and bubble. `hideTopic` cancels every reveal timer and clears sequence state. Repeated focus/pointer/tap triggers preserve an active exploration. Ambient mode bypasses the three-point sequence. No grid geometry changes.


## Portal-relative visual geometry — 2026-10-26

`src/scripts/grid.ts` now wraps the existing `.tile-portal`, three `.tile-mark--{top,left,right}` diamonds, and three `.tile-topic--{top,left,right}` labels inside a single `.tile-portal-cluster` within the square tile face. Queries and delegated pointer/focus events continue to use the existing portal and topic class names. The stone-select button remains an independent sibling and therefore retains its full tile hit area outside the portal.

`src/pages/index.astro` sizes the wrapper at `width:56%; aspect-ratio:1`, gives its circle `width:100%; height:100%`, and locates the wrapper at `left:50%; top:45%`. Marker centers are placed at exactly `half portal diameter + 6% tile size + half 7px marker` along the top, left and right axes. This single radial formula replaces the previous unrelated face-percentage positions and the long-title 53% portal override. The name is positioned independently at the bottom and can use its smaller font without influencing the circle geometry. All three bubble wings are anchored relative to the corresponding marker's top edge in the same wrapper. Parent `pointer-events:none` and child `pointer-events:auto` on the circle retain portal-only inspection; info panels remain passive.

`tests/portal-layout.test.mjs` checks the single width, consistent wrapper, same radial offset and attachment declarations, and evaluates clearance for representative tile sizes. These are source/geometry tests rather than actual rendered screenshot comparisons. Interaction, browser/device visuals and Astro build are pending verification for this change.

## Shift clock and transition ownership — 2026-10-26

`SHIFT_DURATION_MS=4400` in `grid-shifts.ts` supplies the fixed renderer clock. `Moving` has no duration override. Selecting any tile during a shift queues the semantic source; switching an open bloom queues close until the event completes. `resumeMovement` only compensates for existing pauses and never accelerates the event.

`.is-bloom-opening` exclusively enables the opening transform transition; `.is-bloom-closing` enables the return. `.is-blooming` alone does not animate slot transform changes. This matters because shift completion synchronously reassigns source identities to resting DOM slots: CSS must not interpolate those slot resets. Pure geometry alone did not expose this CSS lifecycle defect.

`syncProjects` maps cells through the active vacancies before checking visibility/retention, matching visual occupancy used by rendering and entrance staging. Visual-to-resting inversion and source history remain the coordinate model; no diagonal path correction or fade replacement is added.

## Waiting presentation and portal artwork — 2026-10-26

`highlightSelection` assigns `.grid-tile--waiting` only to the highlighted semantic source while an active shift blocks a pending selection or queued close. It also sets `aria-busy` on that tile’s select button. The pulse animates only opacity on `.tile-select::after`; the grid tile transform remains owned by the motion renderer. Existing reduced-motion CSS disables the animation. Completing or cancelling the queue clears the class and busy indication.

`populate` creates an empty-alt, non-draggable, lazy/async image only for project ID `babuni-dev`; it clears portal children and the artwork class when reassigning a recycled slot. The image is served from `public/portal-content/PortalContentBabuniDev.png`. The button keeps its topic accessibility label and pointer handling. CSS clips image overflow at the 50% rounded aperture, uses centered `object-fit:cover`, and layers an inset rim above the image. The original PNG is 1254×1254, 1,868,243 bytes; no derivative or image optimization pipeline is introduced. Cache reuse avoids a separate source file per repeated tile; performance on slow devices remains unmeasured.

## One interactive control per tile — 2026-10-26

The full-face `.tile-select` button sits above the decorative portal cluster. `.tile-portal` is now an aria-hidden div, retaining artwork/rim styles and children. Only the select button receives visibility tab-index handling; its accessible name combines project title and topic labels. `selectFrom` also resolves the enclosing tile for border/padding hits.

Pointer/focus topic delegation uses that same tile button; related-target checks distinguish leaving a tile from internal movement. Pointer release still requires matching down/up controls and a non-drag gesture, and native keyboard click delegates to the same selection routine. Portal-specific pointer bookkeeping and pinned touch-topic state are removed. The portal remains non-interactive with pointer events disabled; topic wings remain passive overlays. No coordinate, timing or shift-history changes.

## Persistent bloom anchor and mobile topic ownership — 2026-10-26

`bloomAnchor` stores the selected resting cell when opening, independently of recycled DOM slots. Rendering, shift eligibility, entrance staging, and ambient exclusion use this anchor while the bloom exists; they no longer depend on locating an onscreen selected slot. `ProjectPlacement.sync` retains the pinned semantic source even beyond its ordinary retention band, so returning restores the selected identity. The extra retained entry is released normally when unpinned. Module elements remain in the translated world.

`paintedCell` is shared by tile transforms and center-topic hit testing, combining row vacancy insertion with the eased active line displacement. `tileAtCenter` uses half-open cell bounds for unique boundary ownership, with center world coordinates `.5 - pan / tileSize`. Refreshes occur during field/shift painting and input/visibility changes. Mobile input is detected with `(hover: none) and (pointer: coarse)`; desktop hover/focus and ambient behavior stay separate. The mobile center class prevents drag CSS from hiding its topics, while ambient timers skip generating hints in that mode. No extra animation loop or project-opening gesture is added.

## Anchor-topic exclusion and module design boundary — 2026-10-26

`showTopic` rejects the tile occupying `bloomAnchor` only while `bloomModule` exists, clearing any old topic state. Opening a bloom also clears existing topics on that element. The shared guard covers desktop exploration and mobile center ownership without disabling topics on surrounding tiles, duplicate project IDs, or merely pending selection. No selection, positioning or timing change.

**Proposed next architecture, not implemented:** A project-owned ordered module list with stable module IDs; a shared module contract for title, preview, typed content/source and attribution; family-specific preview/detail renderers; and a layout planner independent of content identity. Text, gallery, media, history and resources are draft families (CONTENT). History entries can reuse text readers. Module placement, cell spans and first-view ordering require refinement before implementing full bloom.

## Content-backed small-bloom module layer — 2026-10-26

`src/content/project-modules.json` owns per-project module identities, curated previews, body/document references, media and provenance. `project-content.ts` resolves actual local Markdown documents into text bodies and preserves a summary fallback for other provisional projects. `project-modules.ts` defines the shared model, content filtering, sampling without replacement, nine-preview cap, independent reveal scheduling and supported embed URL validation. Development history is an editorial text role at this stage, reusing the document contract.

`module-preview.ts` renders text, image collections, local video or user-activated allowlisted external players, and resources. Native videos use controls, playsinline and preload=none with no autoplay; image assets are lazy/async. Preview rendering does not imply implementation of the later expanded-page reader. The catalog has no nine-module storage limit; only the sampled view does. Selected IDs and vacancy positions stay stable until closure.

`grid.ts` reserves sampled module cells before rendering the sequential appearance and owns all reveal timers. The old summary/metadata-only construction is replaced by an array of typed panels, with one existing Close action on the first assigned preview. Closing removes every panel and timer. Switching still waits for active shifts at the original pace, closes first, then recenters.

Vacancies optionally carry `originColumn` to split expansion around the project axis. `occupiedCell` subtracts the row’s left-side vacancy count before insertion; `restingCell` adds it back during inversion. Legacy vacancies without that field retain their old mapping. Shift history captures the entire footprint including its origin metadata, so commit inversion matches rendering. Dynamic row/column protection uses every module vacancy plus the anchor. The one-through-nine tests verify fixed anchor, unique occupied cells, non-overlapping horizontal expansion and correct vertical endpoints. No diagonal motion or globally accelerated shifts are added.

Media is versioned in GitHub but served by the website host. Four selected original clips total approximately three minutes; browser-chrome-cropped 960px H.264 derivatives and posters occupy about 5.6 MiB. The original 26-minute mixed recording is excluded. Full text bodies currently ship with the client catalog (about 195 KiB client JavaScript before transfer compression at this checkpoint); deferred text loading can be revisited if actual performance warrants it.


## 2026-10-26 — Button Game portal artwork

`DemoProject.portalArtwork` is an optional public URL. Recycled tiles clear prior portal children and load the assigned project artwork; records without a URL retain the color fallback. Artwork assignment is explicit, independent of tile position.


## 2026-10-26 — Eight modules around the center

**Current rule:** `MAX_BLOOM_MODULES=8`; `MODULE_OFFSETS` contains exactly the eight immediate neighbors, excluding the center. Earlier nine-preview descriptions are historical and superseded. Generic vacancy mapping and scheduler are unchanged. Tests cover one through eight reserved cells and assert the exact square perimeter.


## 2026-10-26 — Draggable big bloom and module detail

`lib/big-bloom.ts` filters content and lays out every populated module, without the small-preview cap. It fixes the selected identity at cell (0,0), shuffles the remainder and assigns unique square-ring cells. `scripts/big-bloom.ts` owns a separate camera, native project dialog and nested detail dialog. The grid/small-bloom DOM remains intact and inert beneath the modal. Reveal timers/ResizeObserver/media clean up on exit; details restore focus and retain the camera. Pointer capture begins only after 9px drag intent, suppressing activation after dragging; embedded controls are excluded. No wheel pan interception is installed.

`grid.ts` queues big-bloom entry until any active shift completes with its original duration, cancels pending entry on selection/close, and suspends further rounds while big bloom is present. Return recenters the retained anchor/sample; a viewport resize during big bloom defers the grid rebuild until return and preserves module DOM during that rebuild. Existing small-bloom pan and shift geometry remain separate.

`ModuleVideo` and `videosForModule` support a project-level `videos` array plus legacy single `video`. A preview shows the first recording and collection count; detail renders the collection with deliberate playback, no autoplay and preload none. External player frames require explicit loading and existing allowlist validation. The document reader builds text nodes/HTTP(S) links and basic blocks; raw HTML is never executed. Relative source-document routes and rich Markdown tables/inline formatting are not implemented.


## 2026-10-26 — Big bloom grows inside the living grid

`lib/big-bloom.ts` now defines a fixed top-first clockwise nine-position ring, then three-column rows extending downward. `bigModuleCell` converts module coordinates into 2×2 grid cells; `bigBloomVacancies` reserves all four cells except the selected module’s anchor cell. `occupiedCell` therefore preserves the actual project tile without a clone or an empty slot elsewhere. The tile’s z-index makes its deliberate overlay the only exception to panel/tile disjointness. Ordinary tiles still move horizontally through the shared vacancy map, and shift history captures the entire active footprint.

`grid.ts` owns both bloom depths, the same camera/manual-input controller and normal shift scheduler. Detached small panels/cells form a retained snapshot; entering mounts large panels in the same world layer. The shared camera centers the selected rectangle while the row runs clear space. Ordered reveal follows after geometry settles. Back restores the old sample and recenters the anchor. Active shifts finish normally before either depth changes; hidden/fullscreen detail alone pauses motion. Only `scripts/module-detail.ts`’s detail controller creates a modal now. It restores focus and preserves the live-grid camera.

`gridWindow` accepts an optional horizontal `columnBufferCells`, defaulting to the existing buffer. First big entry expands the bounded horizontal source pool to six cells per side (vertical buffer remains two) and rebuilds while preserving active panels. This allocation is retained for the session rather than repeatedly recreated. Resizing an open big bloom preserves its layout and cached small panels while recomputing pixel positions. Native scrolling is clipped in big bloom so the camera exclusively owns field positioning. Pointer capture resolves taps on module bodies separately from drags and excludes media/link/Read more controls.

`moduleIntro` derives a bounded longer excerpt from body text; big preview rendering adds real collection captions, titles and credit. Data definitions and the four-video collection remain unchanged. Fullscreen detail retains safe document/media rendering and deliberate playback. The former big modal, fixed top-left mini portal and separate pan state are removed.


## 2026-10-26 — Four additional portal images

Four additional project records now declare `portalArtwork` URLs. The existing recycled-tile renderer handles them without new branches or behavior changes; unassigned projects retain their color fallback.


## 2026-10-26 — Stronger action and waiting feedback

`interaction-feedback.ts` installs delegated pointer/Enter/Space acknowledgement for tile and bloom controls, including detail buttons outside the grid. A WeakMap replaces a prior press timer on repeated presses; each highlight clears after 240 ms without changing dispatch or motion. Grid selection busy state includes pending depth changes, centering and bloom preparation. `queueDepthChange` owns/clears the originating button’s waiting class and aria-busy on entry, replacement or cancellation. Existing geometry and scheduling durations are unchanged.


## 2026-10-27 — Content validation and authoring

`scripts/content-tools.mjs` validates catalog data before production build via `prebuild`, reusing runtime populated-content and embed rules. It checks the stable project inventory, local public files and registered document paths. It reports precise errors and exits unsuccessfully on invalid content. `content:template` prints an empty definition without mutation. No runtime requests, dependencies or CMS were added. Document registration currently remains explicit in both the runtime provider and validator.


## 2026-10-27 — Five more project portals

Added five static PNG files under `public/portal-content` and explicit URLs on existing stable project records. The existing content validator checks their file existence; no renderer changes are needed.


## 2026-10-27 — Framed detail reader

Detail retains the existing native HTML dialog lifecycle, focus trap, Escape return and media cleanup in module-detail.ts. Global styles in index.astro now bound the panel as a centered square and animate its entrance/backdrop. No asynchronous close state or new interaction timers were added. Overflow remains inside the dialog; reduced motion uses the existing global animation override.


## 2026-10-27 — Hidden scrollbars

Global CSS uses scrollbar-width:none and a hidden ::-webkit-scrollbar fallback. Existing overflow:auto containers remain intact; detail no longer reserves scrollbar-gutter space.


## 2026-10-27 — Repository-backed project documentation

`src/content/project-repositories.json` maps every stable tile ID to a public repository/branch or explicit unresolved status. `src/lib/repository-content.ts` defines ten supported document paths and pure composition/excerpt logic. `scripts/sync-repositories.mjs` checks anonymous public metadata, resolves a branch once with git ls-remote, downloads only allowlisted files at that commit, tolerates only 404 for absent paths, bounds response size/time and writes `repository-documents.json` only after a successful complete refresh. No GitHub token reaches browser or refresh requests.

`project-content.ts` resolves BABUNI.DEV’s local raw imports and the versioned remote snapshot through the same module contract; curated assets/resources survive. `content:check` validates mappings, snapshot identities and the resulting modules before build. `content:report` regenerates REPOSITORY_CONNECTIONS.md. Ordinary builds remain offline and use committed content; fetching latest source requires `content:sync`. All imported bodies are currently bundled with the interactive client; the build emits a large-chunk warning. Per-project lazy loading remains open rather than hiding the cost or changing interaction timing in this task.


## 2026-10-27 — Split documented project content out of the initial UI bundle

**Background.** The initial browser bundle eagerly included `src/content/repository-documents.json` (about 1.34 MB) and ten `?raw` local documentation imports. This triggered a Vite large-chunk warning in Babuni.dev's successful local production build. Such data must not be included on a grid-only visit.

**Offline build pipeline.** `scripts/build-document-assets.mjs` reads the committed `src/content/project-repositories.json`, `src/content/repository-documents.json`, ten local allowlisted Markdown files, and validates mapping/snapshot provenance with existing validators. It creates a compact `src/generated/document-index.json` (brief preview plus the pre-existing 1,600-character big-bloom intro) and copies complete raw Markdown to `public/_project-docs/<public-repository-slug>/<approved-filename>`. All generated output is gitignored; originals and reviewed snapshots remain version-controlled. This operation runs via `predev`, `pretest:grid` and `prebuild`; normal builds never call GitHub. `content:sync` continues to refresh reviewed snapshots separately, followed by local prepare/check/test/build.

**Browser content path.** `src/lib/project-content.ts` statically imports the lightweight generated index, the manual module catalog and repository mappings, **not** the full snapshot or raw Markdown. It creates text modules with `intro`, `bodyUrl` and an empty `body`, while preserving curated teaser copy. `moduleHasContent` recognizes the presence of a source URL as real populated text. `big-bloom.ts` uses `intro` if present and otherwise retains its previous body/preview algorithm. Both bloom depths remain synchronous, including selection and reveal timing. `module-detail.ts` requests the one same-origin allowlisted source file when its text detail opens, aborts on close, and provides a recoverable error state and retry button. `loadIndexedBody` constrains paths to generated same-origin allowlisted repository documents; the renderer still uses text nodes and never injects source HTML.

**CI.** `.github/workflows/ci.yml` triggers on pushes to main, pull requests and manual dispatch, uses a read-only token, installs locked dependencies with Node 24, runs `npm run test:grid` (which prepares content automatically) and `npm run build` (which includes content validation). No release, secret or deployment action is configured.

**Limits:** The initial compact index still grows with source-document counts and may need further splitting in a larger future portfolio. Generated documents are static and public just like their GitHub source; no private repository content is exported. All source links retain their snapshot SHA (local Babuni.dev docs link to main). Verify actual chunk sizes, MIME/CORS behavior on deployment, network errors, browser interaction and CI completion before claiming success.


**CI-driven parity correction:** The first 97-test GitHub Actions run found that applying `moduleIntro` to an already generated intro can trim its trailing ellipsis twice. `moduleIntro` now returns `intro` untouched, and only builds a new intro from `body` or `preview` when no precomputed intro is available. Source bodies and module IDs are unchanged.


**Measuring the next bottleneck:** Even after the full source Markdown moved to separate static assets, the clean CI build on `3041e01` still warned about a >500 kB JavaScript chunk. `scripts/report-bundle-size.mjs` now reports raw and gzip file sizes for emitted `dist/_astro/*.js` after builds via `npm run bundle:report`. This tool does not change bundling, request scheduling or the living grid; it provides concrete evidence for possible future per-project preview-index code splitting.


**Observed payload, 2026-10-27:** On passing GitHub Actions commit `a12fde3`, `npm run bundle:report` measured one JS chunk of **584.7 KiB raw, 174.0 KiB gzip**; Vite retained its default >500 KiB warning. These are compiled-file sizes, not transfer or first-contentful-paint metrics. The complete Markdown is not in this JS; the remaining metadata index still has intro text for synchronous big-bloom rendering. Future work can split the compact index by project if warranted by a real waterfall/UX problem, but must not make tile selection or its reveal choreography wait unexpectedly.


## 2026-10-27 — Transfer resident tiles at autonomous shift completion

`src/lib/shift-settlement.ts` builds a pure destination→source-slot permutation for each independent `ShiftEvent` of a round. It chooses shifted tiles using `occupiedCell(slot,bloomCells)` so the column index matches the *actual visual* line when the bloom has reserved neighboring cells. Rows/columns are sorted along the moving axis; a shift by one cell rotates the ordered residents by one. The one wrapping element goes to the opposite edge of the bounded DOM buffer. The round planner already chooses a single axis and distinct line indices, so these permutations are independent.

In `src/scripts/grid.ts`, `settleMovedResidents` captures an immutable snapshot of each slot's current `{element,projectIndex}` and applies the permutation to both fields. Each reassigned DOM element receives its new slot's absolute `left`/`top` and its per-tile transform is reset, which matches the position it reached at animation fraction 1. No DOM image nodes are detached, and no new `<img>` elements are created just to settle an onscreen tile. **Only then** does `frameMovement` append the completed moves to `history`, call `updateField(true)` and paint the non-moving layout. `populate` continues to legitimately rebuild artwork on true project identity changes in offscreen recycled slots.

The design avoids expensive global image preloads and leaves `SHIFT_DURATION_MS`, easing, identity assignment history, bloom vacancies and selection/depth controls unchanged. Tests cover both move directions, opposing independent lines, bloom-displaced visual coordinates and renderer call order. Actual browser compositing and identity continuity must be verified on desktop and phone before this is declared a completed visual correction.

## Portal artwork WebP handoff (2026-10-27)

`src/lib/demo-projects.ts` assigns twelve canonical `/portal-content/*.webp` URLs via the existing `portalArtwork` field; `src/scripts/grid.ts` continues reading this same field and creates the identical circular portal image element. One new mapping is BuxbrewResist, whose project ID previously had no artwork. The other eleven change only file extension.

`scripts/import-portal-artwork.mjs` is an opt-in local helper for Babuni.dev's already-converted WebP files, not an image converter. It validates the expected twelve local files by normalized basename and RIFF/WEBP signature, copies bytes into `public/portal-content/` if the source is elsewhere, or renames noncanonical filenames in-place if they already reside there. It leaves conversion, quality, colors, transparency and dimensions untouched. Use `git add -A public/portal-content` to stage both new WebPs and old PNG deletions. `tests/portal-webp.test.mjs` covers catalog mapping and importer behavior.

The existing `content:check` validates that every assigned artwork path exists in `public/`. As a result, the code-only change cannot pass CI until the second, user-owned binary commit arrives. Do not disable this safety check to mask missing files.


## 2026-10-27 — Complete supplied WebP artwork and retain reader attribution

All fifteen explicitly assigned portal WebP binaries are now versioned with their metadata. The PNG variants are superseded and removed. Asset existence validation and WebP assignment tests prevent missing deployment files. Actual image decoding was checked separately from header-only import checks.

`src/scripts/document-body.ts` owns asynchronous text/loading/error/retry rendering within its own element. `module-detail.ts` mounts that element alongside source/credit footers and supplies the existing AbortSignal and current-view guard. Tests exercise success, retry and stale/cancelled responses without adding a DOM dependency. Generated document assets continue to be prepared before dev/test/build.


## 2026-10-27 — Render repository Markdown as document structure

document-reader.ts now uses Marked tokens and constructs semantic DOM directly. It never assigns untrusted HTML to an HTML parser. Text/entities are decoded only into text nodes; inline code/fenced code remain literal. Raw HTML tokens remain visible text. Link targets are checked for HTTP(S) and credentials; relative references use module.source, passed through document-body.ts and module-detail.ts. Heading links use reader-scoped targets rather than moving the grid. Markdown image syntax produces an explicit link instead of loading media. Tables use a local overflow wrapper; source/credit siblings retain their independent lifecycle. Marked is recorded in package.json/package-lock.json.


## 2026-10-27 — Dismiss the reader from its surround

reader-dismissal.ts installs backdrop gesture and native dialog cancel handlers. It checks primary pointer origin, target identity and current panel bounds before consuming an outside click and invoking the existing return path. module-detail.ts removes the old button and focuses the title on opening. Closing still aborts pending document requests, stops media, restores the trigger focus and resumes the retained big bloom.


## Shared Markdown preview rendering — 2026-10-27

`module-preview.ts` reuses `renderDocument` in noninteractive mode: no document anchors or duplicate heading IDs in cards. `markdown-excerpt.ts` retains complete Markdown blocks when they fit and closes inline wrappers when shortening paragraphs. Preparation writes Markdown previews/intros into the compact index; full document bodies still load only for the reader. DOM construction and URL/media safety policies are shared across depths.


## Persistent navigation — 2026-10-27

`site-navigation.ts` owns the searchable list and shared-header modal attachment/restoration. `grid.ts` resolves stable project IDs into current tile residents, waiting for active shifts/transitions and closing existing blooms before centering/opening; a missing project can reserve an offscreen cell through `ProjectPlacement.assign`. No grid reset or shift retiming is required. Reader modal occupies the viewport with an independently animated/scrolled square panel and fixed header. Dismissal measures the inner panel, preserving outside-click and Escape behavior. Screenshot assets are static gallery entries, with inventory in `docs/VISUAL_DOCUMENTATION.md`.


## Reader exit lifecycle and contextual header — 2026-10-27

`reader-transition.ts` owns a cancellable 420ms Web Animation completion, keeping modal and header alive until shrink finishes; reduced motion/no animation support finishes immediately. Replacement cancels stale completion. `module-detail.ts` reports document title to the grid’s activity callback and still aborts body fetches/stops media on dismissal. Responsive CSS scopes edge-to-edge rectangular geometry to phone widths, with dynamic viewport/safe-area sizing. Shared-header help supports tap state, hover/focus and outside/Escape dismissal. About Markdown is editable at `src/content/about.md`; no chat history is shipped in the client.

## 2026-10-27 — Documentation audit #28: current architecture and snapshot boundary

The active application is **Astro 7 + TypeScript browser modules**, with `src/scripts/grid.ts` coordinating recycled tile residency, `src/lib/project-placement.ts` preserving stable project identities, `src/lib/grid-shifts.ts` owning displacement, and bloom geometry/topical interaction in purpose-built libraries. `src/scripts/site-navigation.ts` attaches the shared header, searchable Projects list and About across the four stages, including the modal reader.

The content pipeline is deliberately **offline at visitor runtime** for the repository list: `scripts/sync-repositories.mjs` fetches allowlisted public-source documentation only on explicit sync, and `scripts/build-document-assets.mjs` prepares static document assets from reviewed, committed metadata. `src/content/repository-documents.json` is a **revision-pinned snapshot**, not a webhook or live per-visit fetch. The initial experience carries compact previews; full document bodies load when a visitor opens the reader. A new Git commit in an external addon repo does **not** automatically alter this site's content.

`src/scripts/document-reader.ts` uses Marked tokens and explicit safe DOM construction, without executing raw HTML. `src/scripts/module-preview.ts` shares noninteractive formatting, while `document-body.ts`, `module-detail.ts` and `reader-dismissal.ts` manage loading/error/retry, source/credit continuity, panel lifecycle and backdrop/Escape return. Both navigation and reading retain the current bloom camera and normal shift timing.

As of this tree: **53 candidates**, **34 tiles tied to 33 public repos**, **15 supplied WebP portals**, and **21 archived AI test captures plus two original images** according to the visual manifest. Prior journal reports 126 tests/build and desktop browser checks; no tests were run in this docs-only audit. Real-device, full accessibility, bundle-performance and deployment acceptance remain separate.

## Public image guard — 2026-10-27

`check-webp.mjs` recursively checks public image extensions and RIFF/WEBP/VP8 container signatures, and runs in `content:check` before build. Regression tests cover current assets and renamed-invalid/legacy fixtures. Gallery/poster references target WebP; full source Markdown references are preserved as documentation links. No new runtime image codec dependency. Original captures remain outside the deployed public directory.


## Playback clock and render caches — 2026-10-27

`shift-playback.ts` integrates logical elapsed time and playback rate with a frame-partition-independent linear speed ramp. Pointerdown does not pause; actual drag/keyboard panning requests braking. `grid-render-cache.ts` memoizes reverse-history coordinates by history length with a bounded map and compiles immutable vacancy footprints into sorted row mappings. Geometry equivalence tests include extended/3x3-sized cases. `grid-profile.ts` creates a hidden local output only in development with `?grid-profile=1`, sampling bounded rAF intervals by phase; no telemetry and no production sampling. It measures callback gaps, not GPU paint or physical display FPS.


## Spatial keyboard layer — 2026-10-27

`spatial-navigation.ts` chooses directional neighbors, preferring aligned items and supporting arbitrary larger-bloom rows. `spatial-keyboard.ts` owns input mode, roving focus and outline; arrow movement does not call activation. Space/Enter invokes the existing button action once, and transition guards ignore repeats/busy activation. `grid.ts` provides painted tile/module coordinates and stage return hooks; its previous held-arrow panning path is removed. Focus restoration uses the existing identity/occupancy model, separate from open-bloom selectedChoice. Only reveal an offscreen target enough to keep it usable; native focus must not scroll the grid surface itself.

## Browser branding — 2026-10-27

`astro.config.mjs` disables `devToolbar.enabled` for this project. The document head links `/favicon.webp?v=b-mark-1` as `image/webp`, size 64×64; the suffix distinguishes cached earlier icons. Only the compact derived favicon is public, not the full-resolution generated source. This configuration and static-asset change adds no interactive runtime work.


### Header B mark — 2026-10-27

Babuni.dev additionally requested the B to the left of BABUNI.DEV in the persistent header, using WebP, and explicitly authorized committing, pushing, updating and restarting the local site for future changes. AI reused the transparent 64×64 favicon at 32×32 CSS pixels, with fixed dimensions and decorative empty alternative text beside the existing accessible brand name. This adds no image duplicate or interaction changes.

## Reader scrolling — 2026-10-27

`reader-scroll.ts` installs a pointer-captured thumb beside `.reader-scroll-content` inside the existing animated `.module-detail-panel`. ScrollTop remains the position authority; pure `readerScrollMetrics` maps clamped scroll position onto the available handle travel. ResizeObserver watches viewport and article for async document/media changes; native scroll events update the indicator. Close/replacement removes observers and the thumb. The fixed shell clips while its inner content scrolls; no per-frame loop or dependency is added.

## Session-aware source cache — 2026-10-27

`createSourceLookup` advances its resident map from its previous history revision by applying inverse appended moves to destination coordinates and consulting the prior cache. Edge misses replay only the old prefix. New-coordinate misses use full history. LRU promotion/individual eviction caps cached cells at 2,048; historical shift events remain authoritative and append-only. `sourceCell` bypasses occupied/resting vacancy allocations for empty footprints. This reduces repeated long-history replay for warm cells, not unbounded historical storage or every rendering cost. The benchmark script isolates calculation work, not display FPS.

## Separate documentation sources — 2026-10-28

Planned public editions use the existing ten-path Markdown contract in separate repositories; original implementations remain private. No authenticated private source is added to the website importer. The four existing mappings remain private-review until remote creation and anonymous verification succeed. The prepared publishing script lives outside the website runtime and does not alter repository visibility. See PUBLIC_DOCUMENTATION_PLAN.md.

## Four public edition snapshots integrated — 2026-10-28

The four mappings now target separate public documentation repositories. Anonymous fetchSnapshot checks verified public identity and resolved commits before any local mapping/snapshot writes. Forty new documents were merged into the snapshot without refreshing existing sources. Coverage is 38 tiles connected to 37 public repositories, including local/shared BABUNI.DEV; 36 external snapshot entries. Existing build preparation emits the new reader assets and preview metadata offline. No private implementation is an import source.

## Responsive pool rebuilding and production measurement — 2026-10-28

`rebuildPool` preserves active/pending selections as well as big bloom. It reuses bloom panel DOM and reservation data while recreating bounded tile slots. `resizedPan` converts pixel pan/camera endpoints between tile scales to preserve cell-space positions without restarting centering. No shift-history or motion timing change is involved.

`report-production-size.mjs` inventories artifact bytes by type and estimates gzip/Brotli for JS; it does not assert compression is enabled on a deployed server. Local browser measurements used a temporary instrumented static build outside the source publication path. The probe is not a runtime dependency and is removed by a clean production build. Full Markdown remains separately fetched; synchronous generated preview/intro metadata remains the main large-chunk contributor. See PERFORMANCE-2026-10-28.md.

## Catalog withdrawal consistency — 2026-10-28

The four withdrawn IDs are removed from demoProjects, repository connections and both topic maps. Removing connections also prunes newly orphaned external snapshots; preparation removes their generated reader assets on the next build. Retained mappings/snapshots and semantic IDs are preserved. Search continues to derive from the same active catalog as the grid. Current totals: 49 entries, 35 public-source connections, 34 external snapshot records and 326 external Markdown bodies (plus ten local documents). MorkahjaWorld's separate curated scope module records human clarification without altering pinned public source bodies. No repository API mutation is involved.

## Two further catalog withdrawals — 2026-10-28

Removed two unresolved IDs consistently from the catalog, repository mappings and both topic dictionaries. Search continues to derive from the same catalog as the grid. There are 47 active entries, 35 connected public sources and 34 external snapshots; no imported document snapshot changed in this withdrawal.

## 2026-10-28 — Warehouse Performance Model withdrawn

**Babuni.dev requested:** remove Warehouse Performance Model too. **Implemented by AI:** removed its semantic ID from the active grid/search catalog, both topic maps and unresolved repository mappings. No connected snapshot or curated module existed; no repository, document, artwork or other project was deleted. Current totals: 46 entries, 35 connected public sources, nine missing-repository entries and two family-clarification entries. Historical inventory mentions remain historical. No interaction timing or layout change.

## 2026-10-28 — GuildChatAI withdrawn

**Babuni.dev requested:** remove GuildChatAI too. **AI implementation:** removed its active catalog/topic/mapping records and the orphaned public GuildChatAI snapshot (ten documents). All other retained snapshots, projects, artwork and interaction behavior remain unchanged. No repository deletion was requested or performed. Active totals: 45 entries, 34 connected public sources, 33 external snapshots and 316 external documents. Historical research mentions remain historical. Verification is recorded in DEVLOG.

## 2026-10-28 — Dual-PC Streaming Setup withdrawn

**Babuni.dev requested:** remove Dual-PC Streaming Setup too. **AI implementation:** removed its active semantic ID, topics and unresolved repository mapping. It had no connected source snapshot or curated module content. All other sources, projects, artwork and interactions remain unchanged; historical mentions remain historical. Current totals: 44 entries, 34 connected public sources, eight missing-repository entries and two family-clarification entries. No repository deletion or new timing/layout change. Verification is recorded in DEVLOG.

## 2026-10-28 — Mech-Arena withdrawn

**Babuni.dev requested:** remove Mech-Arena too. **AI implementation:** removed its active semantic ID, topic records and unresolved repository mapping. It had no connected source snapshot or curated module content. Other projects, documents, artwork, layout and timing remain unchanged; historical research mentions remain historical. Totals: 43 entries, 34 connected public sources, seven missing-repository entries and two family-clarification entries. No repository deletion. Verification is recorded in DEVLOG.

## 2026-10-28 — Local Prompt Lab is part of Anskar Grotzschnapf

**Babuni.dev clarified:** Local Prompt Lab is part of the Anskar Grotzschnapf project, not an independent project. **AI implementation:** removed the standalone catalog/topic/mapping records, retaining Anskar Grotzschnapf and its existing public source unchanged. No imported Local Prompt Lab snapshot or curated modules existed to transfer. Preserve supplied LocalPromptLab.webp as historical artwork rather than delete it. Active totals: 42 entries, 34 connected public sources, six missing-repository entries and two family-clarification entries. Nineteen active artwork assignments; twenty supplied portal WebPs retained. No repository deletion, automatic source rewrite or interaction change. Verification is recorded in DEVLOG.


## 2026-10-28 — Placement capacity and shift identity

`ProjectPlacement(projectCount, placeholderCount)` separates real catalog indices from optional neutral indices. Runtime uses five neutral identities. `stageEntrances` reserves all last-visible values (including departures), plus the pinned selection, then assigns final incoming identities before movement. `sync` preserves continuing source assignments and reserves an offscreen pinned project against clones. Free real IDs are preferred; neutral capacity absorbs shortages and may repeat decoratively. Legacy zero-filler callers retain the old saturation fallback. Source coordinates still reverse completed shift history, including displaced bloom columns; no diagonal animation workaround was added.

Rendering explicitly clears project datasets/art/text and disables neutral controls; keyboard, topics and selection filter neutral indices. Fillers are not content records. Shared portal filename imports are deduplicated, allowing two retained guild entries to use one WebP without duplicate processing. Current content: 43 real projects, 35 connected public repositories including this site, 34 external snapshots, 326 external plus ten local documents prepared separately.


## 2026-10-28 — Bounded neutral capacity and menu-only metadata

The runtime now uses `ProjectPlacement(realCount,3)`. `choose` prefers unused real identities, then unused neutral identities, then real repeats; neutral fallback never repeats. `sync` reserves continuing/staged identities before processing new arrivals. Buffer-only cells prefetch real indices; a neutral buffer candidate from earlier visibility is reconsidered when entering, preventing accumulation. `stageEntrances` reserves departing tiles and pinned/staged selections, and entrants keep their final identity through intermediate camera sync and settlement. Neutral controls remain disabled and excluded from project navigation.

`src/lib/project-groups.ts` is a separate complete membership map used only by `groupedProjects` and menu rendering. Stable catalog IDs and grid spiral order do not depend on categories. The menu retains its search and existing keyboard/direct-selection handlers. Current catalog: 44 real projects (one duplicate removed, two music projects added), three renderer-only neutral identities, 35 connected public repositories and 336 prepared local/external documents. New music modules are manual text/resources; no music iframe, external script or automatic media download is introduced.

Pinned direct-navigation destinations are preserved explicitly on entering view, even if another continuing tile shows the same real project. This avoids failed menu selection without reintroducing visible resident renaming. A focused regression covers this case.


## 2026-10-28 — Character artwork mapping

Stable ID `buxbrew-character-story` now maps to `/portal-content/BuxbrewCharacter.webp` in the catalog. The existing portal renderer/import inventory handles it without new rendering logic.


## 2026-10-28 — Morkahja asset mapping

Catalog ID `morkahja-rpg` references `/portal-content/Morkahja.webp`. Existing portal rendering and catalog-derived import inventory handle the supplied asset; no new rendering logic.


## 2026-10-28 — TotemTimers asset mapping

Catalog ID `totemtimers` references `/portal-content/TotemTimers.webp`. Existing catalog-derived artwork import inventory and portal rendering require no new logic.


## 2026-10-28 — Babuni Gaming catalog integration

Stable ID `babuni-gaming` is a real catalog entry, with `/portal-content/BabuniGaming.webp`, three topic labels and Games-only menu membership. Its three manual modules use existing text/resources rendering; there are no new iframe hosts, scripts or network fetches at runtime. The explicit repository manifest marks no supplied dedicated repository, without blocking manually authored linked content. Current counts: 45 real projects, three unique optional neutral identities, 35 connected public repositories, 336 prepared source documents and 23 supplied portal artworks. Existing repository snapshots were not refreshed.


## 2026-10-28 — EnchantVisuals asset mapping

Catalog ID `enchantvisuals` references `/portal-content/EnchantVisuals.webp`. Existing rendering and catalog-derived artwork import logic handle the asset without new behavior.


## 2026-10-28 — Buxbrew display label

Catalog ID `buxbrew` now displays Buxbrew Addon. Existing identity-based repository, menu membership and module lookup remain valid without migration.


## 2026-10-28 — BuxbrewCharge asset mapping

Catalog ID `buxbrewcharge` references `/portal-content/BuxbrewCharge.webp`. Existing catalog-derived artwork import and portal rendering require no new logic.


## 2026-10-28 — Buxbrew Addon asset mapping

Catalog ID `buxbrew` references `/portal-content/BuxbrewAddon.webp`. Existing catalog-derived artwork import and portal rendering handle the asset without new logic.


## 2026-10-29 — RoarGuild Add-on asset mapping

Catalog ID `roarguild` references `/portal-content/RoarGuildAddon.webp`; community ID `roar-guild-and-community` retains `/portal-content/ROARGuild.webp`. Existing import and rendering logic handle both assets without new behavior.


## 2026-10-29 — MeleeStartAttack asset mapping

Catalog ID `meleestartattack` references `/portal-content/MeleeStartAttack.webp`. Existing catalog-derived artwork import and portal rendering require no new logic.


## 2026-10-29 — Rename independent of source identity

Stable catalog ID `arcanitebrothers` now displays Babuni Admin, so placement/menu identities require no migration. The implementation repository remains private; `project-repositories.json` retains only the separate public arcanitebrothers-docs edition and an updated explanatory note. A curated `source` resources module replaces the default auto-generated source link, labeling it Public documentation and explaining earlier names. Original source snapshots, pinned revisions and standard Markdown bodies are unchanged.


## 2026-10-29 — Admin public source migration

Stable ID `arcanitebrothers` now maps to public repository `babunidev/babuni.admin-docs`. The snapshot uses the same canonical key/repository field and pinned commit `da8b818e0be9fc14ba8176da25ab99ab774223be`; the old active snapshot key is removed. Standard preparation regenerates document indexes/assets and source URLs from the new mapping. Counts and all other source snapshots remain unchanged; the private implementation is not a source.


## 2026-10-29 — BuxbrewDing asset mapping

Catalog ID `buxbrewding` references `/portal-content/BuxbrewDing.webp`. Existing catalog-derived artwork import and portal rendering require no new logic.


## 2026-10-29 — Amazin asset mapping

Catalog ID `amazin` references `/portal-content/Amazin.webp`. Existing catalog-derived artwork import and portal rendering require no new logic.


## 2026-10-29 — Mighty Morkah asset mapping

Catalog ID `mighty-morkah` references `/portal-content/MightyMorkah.webp`. Existing catalog-derived artwork import and portal rendering require no new logic.


## 2026-10-29 — Elixior asset mapping

Catalog ID `elixior` references `/portal-content/Elexior.webp`. Existing catalog-derived artwork import and portal rendering handle the filename without changing stable identity.


## 2026-10-29 — Public activity metadata and fixed runtime order

`sync-project-activity.mjs` queries the latest commit on the configured branch for deduplicated `connected` public sources. Optional CI token requests verify public repository metadata first; anonymous successful commit reads establish public access directly. Only branch, SHA, committer timestamp and check timestamp are retained. Private/unresolved connections are excluded. `project-activity.ts` validates metadata and sorts real project identities; The preparation step also emits ignored `src/generated/grid-order.json` with only ordered project IDs; `grid-projects.ts` resolves that fixed runtime array without mutating `demo-projects.ts`. Commit metadata and sorting code are not added to the client bundle. Grid placement retains its existing index mechanics, while special branding now checks semantic ID.

`prebuild` runs activity refresh before content validation/preparation. Runtime dates live in ignored `src/generated/project-activity.json`. Checked-in `src/content/project-activity.json` supplies last-verified fallback; normal builds never modify it. Offline content preparation merges the newest valid matching generated/baseline records and prunes inactive/mismatched branches. Explicit `activity:sync -- --save-baseline` updates the reviewed fallback. Failed refreshes retain matching verified dates and warn; unknown dates remain undated. Build environments may optionally supply GITHUB_TOKEN/GH_TOKEN to avoid anonymous rate limits, with the public-visibility guard retained. The existing CI workflow uses anonymous requests and verified-cache fallback; its permissions/configuration were not expanded. No credentials or author identities enter the cache/client.

Document snapshots remain independent: a fresh chronological date does not fetch or rewrite full Markdown. Visitors make no GitHub requests; an already-loaded grid never changes identity order. Existing menu groups keep their base catalog/search behavior.


## 2026-10-29 — Active catalog reduction and artwork

Remove `fantasy-rpg-assets` from active catalog, topic maps, AI menu membership and unresolved repository map. Offline preparation regenerates chronological IDs without the retired project; no connected source snapshot or activity record is removed because it had no repository. Catalog now has 44 real projects, 35 public connections, nine undated projects and three optional neutral identities. `gathermap` references `/portal-content/GatherMap.webp`; 33 supplied artwork mappings use existing rendering/import logic.


## 2026-10-29 — Display labels independent of IDs

`ethera-the-stonewrought` displays Ethera; `local-ai-workstation` displays Local AI. Existing source connections, menu categories, activity ordering and artwork mappings continue using stable IDs without migration.


## 2026-10-29 — Remove Fantasy Architecture

AI removed the Fantasy Architecture stable identity from active catalog, group, topic and source definitions at Babuni.dev’s request. Placement remains driven by catalog size; no motion or geometry changes.


## 2026-10-29 — Grimnir portal artwork

**Babuni.dev requested:** use the supplied Grimnir.webp for Grimnir. **AI execution:** map the existing stable project ID to `/portal-content/Grimnir.webp`, preserving the supplied WebP bytes and existing round portal mask. This replaces its provisional colored portal; 34 active projects now have supplied artwork. No project identity, source, timing or placement changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture in this pass. Original artwork is retained without re-encoding.


## 2026-10-29 — ROARSounds portal artwork

**Babuni.dev requested:** use the supplied ROARsounds.webp for ROARSounds. **AI execution:** assign it to the existing `roarsounds` identity, replacing its provisional colored portal. Preserve supplied WebP bytes and the round mask; 35 active projects now have supplied artwork. No timing, positioning, source or identity changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates. No browser screenshot taken.


## 2026-10-29 — Worldbuilding and Roar Guild artwork

**Babuni.dev supplied:** MorkahjaWorldbuilding.webp and ROAR.webp. **AI interpretation/execution:** assign the first to Morkahja Worldbuilding and replace Roar Guild’s ROARGuild.webp mapping with ROAR.webp. Preserve the former file as historical artwork and keep RoarGuild Add-on’s separate image. Both new WebPs are copied unchanged; 36 active projects now have supplied artwork. No identity, source, timing or positioning changes. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture in this pass.


## 2026-10-29 — Correct ROAR artwork assignment

**Babuni.dev corrected:** ROAR.webp belongs to ROAR, not Roar Guild, which already had artwork. **AI error and correction:** the previous assignment inferred the wrong project; assign ROAR.webp to stable ID `roar` and restore ROARGuild.webp to `roar-guild-and-community`. RoarGuild Add-on retains its separate artwork. Earlier entry records the superseded mistake. There are now 37 active artwork assignments. No image bytes or interaction behavior changed. **Verification:** distinct artwork regression assertions, content validation and static production build run before publication with cached activity dates; no browser screenshot taken.


## 2026-10-29 — ROARRunlimited artwork

**Babuni.dev supplied:** RoarUnlimited.webp. **AI execution:** assign the unchanged WebP to the existing ROARRunlimited project (`roarrunlimited`), replacing its provisional colored portal and retaining the round mask. There are now 38 active artwork assignments. Other ROAR-family mappings, labels, timing and placement remain unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — ROARemoteTrigger artwork

**Babuni.dev supplied:** ROARRemoteTrigger.webp. **AI execution:** map the unchanged supplied WebP to the existing `roaremotetrigger` project, replacing its provisional colored portal with the existing round mask. There are now 39 active artwork assignments. Existing labels, other ROAR-family artwork, source mappings, timing and placement are preserved. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser screenshot taken.


## 2026-10-29 — Remove Analubia

**Babuni.dev decided:** remove Analubia to focus this portfolio on their own current projects; they described it as a past corporate collaboration and expressed uncertainty about present ownership. This is the human’s scope decision, not an independently verified ownership claim. **AI execution:** remove its active catalog, menu, topics and unresolved source mapping; preserve historical records and external projects. There are now 42 projects, 35 connected public sources and six needing repositories. No motion or layout changes. **Verification:** full tests, content validation and static production build run before publication using cached activity dates; no browser capture or source refresh.


## 2026-10-29 — LootFeed artwork

**Babuni.dev supplied:** LootFeed.webp. **AI execution:** assign the unchanged supplied WebP to stable project ID `lootfeed`, replacing its provisional colored portal within the existing round mask. There are now 40 active artwork assignments. No project labels, source connections, timing or placement changed. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — Rocket Game 42 artwork

**Babuni.dev supplied:** Rocketgame42.webp. **AI execution:** assign the unchanged supplied WebP to stable project ID `rocket-game-42`, replacing its provisional colored portal within the existing round mask. There are now 41 active artwork assignments. Project identity, source, timing and placement are unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — GroupBuffToggle artwork

**Babuni.dev supplied:** GroupBuff.webp. **AI execution:** assign the unchanged supplied WebP to the existing GroupBuffToggle project (`groupbufftoggle`), replacing its provisional colored portal within the existing round mask. All 42 current projects now have supplied portal artwork. Project names, source mappings, timing and placement are unchanged. **Verification:** artwork regression tests, content validation and static production build run before publication using cached activity dates; no browser capture taken.


## 2026-10-29 — 512-pixel portal publishing assets

**Babuni.dev requested:** make all portal images smaller, suggesting 512 × 512. **AI implementation:** resize all 42 active portal WebPs to 512 × 512 with Lanczos resampling and WebP quality 85, preserving composition and transparency; update renderer intrinsic dimensions. This supersedes earlier byte-preservation rules for these published versions. Originals remain in Git history and in the local non-public `image-originals/portal-artwork-before-512-2026-10-29/` archive with a SHA-256 manifest. No artwork redesign, crop, portal size or animation changes. **Alternatives:** 384-pixel trial was smaller, but 512 follows the human’s chosen resolution and retains more detail. Total active portal bytes: 20,404,098 → 2,843,518 (86.1% reduction); largest 113,292 bytes. Gallery/verification images and favicon are outside this portal-only change. Import tooling still copies supplied files unchanged; intentional publishing optimization is separate. **Verification:** decoded all 42 WebPs and confirmed exact 512 × 512 dimensions; visually inspected a temporary contact sheet (not a browser capture); added a 150 KiB per-portal regression budget. Full tests, content validation and static production build run before publication with cached activity dates. No browser performance measurement claimed.


## 2026-10-29 — First Babuni Gaming video embed

**Babuni.dev supplied:** YouTube video `9fnC1ZI1iSY`, described as the first published stream test/showcase (not the first recording), with quiet microphone audio. **AI execution:** add a fourth Babuni Gaming module, Videos, using the existing click-to-load `youtube-nocookie.com` embed renderer and a descriptive label, not an invented official title. Other videos can join this collection later. Playback is served by YouTube; no recording is copied into the site and existing BABUNI.DEV local clips remain unchanged. Existing renderer requires Load video before creating the external player. **Verification:** content regression coverage, full tests, content validation and static production build run before publication with cached activity dates. YouTube page retrieval failed; official title, playback and embedding permission are not verified and require a live playback check. No browser screenshot taken.


## 2026-10-29 — Second Babuni Gaming video

**Babuni.dev supplied:** YouTube video `B2pMsZPQfCc` as the second published video, with microphone audio still very quiet but acceptable to publish. **AI execution:** append it after the first recording in the existing Videos collection; update collection context to describe both videos. Labels are descriptive, not verified official titles. Existing click-to-load YouTube embeds handle playback; no local video copy or timing/layout changes. **Verification:** ordered collection regression assertions, content validation and static production build run before publication using cached activity dates. YouTube playback and embedding permission remain unverified; no browser capture taken.


## 2026-10-29 — Visible embedded video previews

**Babuni.dev requested:** visible large video previews in modules, the big bloom and reader instead of empty Load video buttons, with the ability to play directly. **AI implementation:** replace the extra load button with a lazy embedded player using the existing approved-host validation, privacy-enhanced YouTube URL and referrer policy. Put the first player above preview text in small/big modules and remove the big-card iframe height cap; the reader shows all collection players at full content width and 16:9. Native hosted clips retain their existing behavior. **Trade-off:** embedded previews may contact the video provider when visible, before playback; this supersedes the prior click-before-player approach. AI keeps playback user initiated to avoid simultaneous audio from multiple modules; no autoplay loop is introduced. Playback controls work inside the embed without opening another bloom. **Verification:** all 32 test files, content validation and static production build passed, including lazy iframe creation and rejection of unsafe hosts. No live browser playback or YouTube availability verified, and no browser screenshot taken.


## 2026-10-29 — Mighty Morkah video collection

**Babuni.dev requested:** embed the Mighty Morkah channel’s videos using the same visible player previews. **AI execution:** add one Videos module with all ten video titles and watch IDs visible on the channel’s Videos page, in its displayed latest-first order. Preserve historical wording and WIP labels. Existing renderer shows the first player in small/big bloom and all ten lazy player embeds in the reader; playback remains user initiated. YouTube serves the media, with no copied video files. Existing overview and profile links remain. **Verification:** direct browser inspection of `https://www.youtube.com/@MightyMorkah/videos` found ten video entries (channel currently displays Morkah); search/page-fetch tools failed before browser fallback succeeded. No individual playback or embedding permission verified. Collection tests, full regression suite, content validation and static build run before publication with cached activity dates. No browser screenshot taken.


## 2026-10-29 — Matching video frames

**Babuni.dev requested:** frame video embeds like their surrounding bloom modules. **AI execution:** wrap supported players in a shared video-frame element with the module’s 2-pixel muted-gold border, 5-pixel dark inner band and shadow. The frame is inside the available content width, with no overlay intercepting player controls; applies to embedded and native videos in small bloom, big bloom and reader. Player aspect ratio and playback behavior remain unchanged. No source or media changes. **Verification:** all 32 test files, content validation and static build passed. Initial DOM test caught use of a property missing from its lightweight DOM fixture; AI used the equivalent children collection and reran successfully. No browser screenshot or visual browser acceptance performed in this pass.


## 2026-10-29 — Selected module quarter overlay

**Babuni.dev corrected:** selected big-bloom content should continue behind the portal tile, with only the bottom-left quarter covered and the right side visible. **AI diagnosis/execution:** remove the selected-card-only half-height cap on `.bloom-preview-content`; use the same full-height scrollable content region as other big cards. The actual anchor tile remains one grid cell over the lower-left quarter of the existing 2 × 2 module. No tile or module repositioning, resizing, timing or media changes. **Verification:** full regression suite, content validation and static build run before publication. Existing geometry tests cover the quarter anchor and vacancies; no live browser visual acceptance or screenshot taken in this pass.


## 2026-10-29 — Keep incoming identities through shift commit

**Babuni.dev reported:** rare identity changes immediately after the first or second startup shift, especially the last incoming tile, suspected after project removals. **AI investigation:** 400 ordinary simulated startup rounds preserved identities. Adding intermediate viewport syncs in which an incoming source briefly entered and left the visible set reproduced a first-round swap with 42 projects and three fillers (seed 0, expected index 1 became 40). This confirms a failure path, not a browser reproduction of the human’s exact incident. **AI implementation:** keep staged entrance sources retained and protected through intermediate syncs; explicitly release reservations only after resident settlement, history commit and final placement sync. Previously the first sync seeing an entrance released it, allowing later syncs to deduplicate/reassign it before completion. No catalog, duplicate policy, shift tempo, geometry or DOM transfer behavior changed. **Alternatives:** avoid padding the catalog or suppressing all deduplication; fix reservation lifetime at the shift boundary. **Verification:** new integrated placement/shift/resident test covers 400 startup rounds with intermediate syncs and all landed identities. The failing simulation passes after the fix; all 33 test files, content validation and static build passed. No sustained browser reproduction or screenshot captured; human startup acceptance remains open.


## 2026-10-29 — Body-first documentation and newest-first logs

**Babuni.dev requested:** move opening authorship, source, version, target, primary-file and verification facts to the end, and show newest changelog/development-journal entries first so modules lead with meaningful content. **AI interpretation/implementation:** add a deterministic Markdown presentation transform at document preparation, shared by repository modules and generated reader assets. Preserve original imported snapshots and upstream repositories; publish a reordered reading copy. Recognized leading labelled facts/lists/tables move intact into a final Document information section. Narrative text, safety notices inside the body, links and nested Markdown remain intact. Only log paths are date-sorted: complete sibling sections move with their subsections, dated entries sort newest first, same-day ties keep source order, undated sections keep their slots. ISO and English month dates are supported; omitted years are inferred only from an unambiguous sibling year. Unreleased entries sort first. No dates or chronology are invented for version-only or undated headings. **Alternatives:** avoid editing dozens of upstream repositories or deleting metadata; use one presentation layer for small previews, big intros and reader text. **Verification:** added metadata/preview, nested log/fence, month-date and ambiguous-year tests; all imported source documents pass a non-whitespace character preservation comparison. Existing exact-body tests now compare the presentation copy. Full regression suite, content validation and static build run before publication with cached activity dates; no source sync, browser capture or manual document-by-document editorial acceptance claimed. Limitations: unrecognized narrative-shaped facts and ambiguous dates retain their original position.


## 2026-10-29 — Larger reader and footer stripe

**Babuni.dev requested:** enlarge the reader to around 70% of available space and vertically from the header to a new thin footer, styled like the header at one-third its height. **AI interpretation/execution:** use 70vw reader width on desktop and full height between the persistent header and decorative footer. Preserve the existing edge-to-edge mobile reader and its bottom dismissal gap. Add an empty, noninteractive footer stripe with matching header background/border, height derived from one third of the current header. Move and restore both header and stripe with the modal so they remain visible at all four depths. Keep desktop outside-click margins, reader scrolling and opening/closing animations. Text retains its readable line-length limit. **Verification:** full regression suite, content validation and static production build run before publication using cached activity dates. No browser screenshot or visual acceptance performed in this pass.


## 2026-10-29 — Warmer and larger typography

**Babuni.dev requested:** larger project titles, with short names larger within the same width, slightly larger bloom text (especially small bloom), and a friendly warm palette like the repository links with readable matching backgrounds. **AI implementation:** length-based tile-title scale (short/medium/long) within the common 89% title width; increase small headings/body including the mobile override, make a smaller increase to big-bloom typography, and raise reader body text from 17 to 18px. Use warm cream/gold headings and body text on charcoal-brown bloom/reader backgrounds. Captions and secondary bloom text grow slightly. Artwork, tile/module dimensions, geometry and animation timing are unchanged; larger content continues to use existing internal scrolling. **Alternatives:** use three deterministic name-length scales rather than measuring text during grid animation; no new font dependency or per-frame layout work. **Verification:** full regression suite, content validation and static build run before publication using cached activity dates. No browser screenshot or visual/device acceptance performed in this pass.


## 2026-10-29 — Physical acceptance and release-readiness audit

**Babuni.dev confirmed:** thorough testing on two physical devices, responsive phone/laptop/wide-desktop coverage, satisfying keyboard and reduced-motion alternatives, topic interactions, fullscreen and many-hour sessions; accept milestones 1–4 and the neutral stone/portal design. Record this as human evidence, not new AI hardware verification. Content remains living WIP; owner project publishing toggles remain needed, and future performance review can follow later. **AI execution:** update current roadmap checkboxes and status, explicitly label older notes historical, keep optional MDX deferred, and document production/SEO/hosting findings in `docs/RELEASE_READINESS-2026-10-29.md`. **Measured:** production build passed; total artifact 15.20 MiB; one 699,389-byte JS chunk (199,545 gzip / 160,907 Brotli simulated), existing large-chunk warning. Initial HTML has no project headings/links; generated content is interactive and source docs load on demand. **AI proposals:** crawlable static project/document routes, search/share metadata, integrated publishing visibility, then separate VPS hostname/directory/HTTPS configuration and real delivery measurement. These are plans, not implemented features or deployment. No DNS, private content, VPS or existing website changes. Verification: static artifact inspection; full tests/content checks/build run before publication. No new live load-time/FPS/browser/device test claimed.


## 2026-10-29 — Prepare public discovery and production delivery

**Babuni.dev authorized:** publish every current catalog project and existing public-source content; implement readable pages, search/share information, sitemap, sensible crawler rules and real links, and investigate the bundle with production caching/compression prepared before weekend hosting. **AI implementation:** add static `/projects/` directory, 42 stable project pages and populated module pages from the same current module/source pipeline (433 HTML URLs total); preserve source links, Markdown safety, authorship, WIP content and date presentation. Add `www.babuni.dev` canonical site identity, per-page titles/descriptions/Open Graph/social images, project CreativeWork data, sitemap and robots.txt. Real project-directory link is in Projects menu, with a no-JavaScript home fallback. No private repositories or unconnected account inventory imported.

**Bundle change:** generate 42 per-project JSON collections and fetch only a selected project, cached with deduplicated pending requests and retry after failure. Start fetching alongside the existing shift/centering procedure; a still-loading selected tile retains busy feedback and stale completions cannot reopen a closed/different selection. Keep the original motion, module content volume and source documents. Initial JS reduced from the audited 683 KiB / 195 KiB gzip to approximately 118 KiB / 37 KiB gzip; the 500 kB warning disappears without raising the warning limit. These are artifact/compression estimates, not internet transfer timings.

**Alternatives and boundaries:** use real, equally accessible readable pages rather than hidden keyword text or bot-only rendering; preserve the interactive grid as the main experience. All current projects are public by explicit human direction; a future publishing toggle remains optional work. Prepare a separate Nginx configuration and deployment guide with gzip, correct cache lifetimes and real 404s; do not change VPS/DNS/HTTPS before the agreed weekend or disturb arcanitebrothers.com. Actual HTTPS, gzip/cache headers, renewals, internet timings and search-account submissions remain open. No special AI file is needed for Google AI search; crawlable text and links are the foundation, without guaranteed indexing.

**Verification:** full tests/content checks/build plus sitemap/metadata/internal-link validation run before publication. Production browser preview confirmed LootFeed readable page, 42-project menu, normal shift-wait feedback, fetched eight-module small bloom, eleven-module big bloom and Overview reader with no browser errors. Two genuine browser screenshots archived as WebP in Visual documentation; physical acceptance remains attributed to Babuni.dev, not this browser check. Nginx configuration is prepared only: no local Nginx executable, live syntax test or hosting installation claimed.


## 2026-10-30 — Keep readable pages secondary

**Babuni.dev feedback:** the separate readable pages feel unattractive and do not need a Browse project pages link in the grid menu; asks how sources update and why the preview connection fails. **AI execution:** remove only that menu link, keeping the approved grid and blooms as the ordinary experience. Readable URLs, sitemap and useful no-JavaScript fallback remain publicly available to people and crawlers alike; they are not bot-only or private pages. No page redesign is claimed. Both readable pages and blooms use the same curated data and revision-pinned public snapshots, regenerated during content preparation/build; upstream document changes require a deliberate content sync, whereas commit-date refresh is separate. **Connection diagnosis:** 4326 was the temporary production preview deliberately stopped after verification; the regular local development server is on 4321. **Verification:** direct local HTTP checks, content validation, static build and canonical/internal-link checks run before publication; no browser screenshot taken for this menu-only removal. No DNS/VPS change or source snapshot refresh.


## 2026-10-30 — Golden shift status in the header

**Babuni.dev requested:** emphasize Rows/Columns are shifting and Waiting for shift to finish with a warm golden glow like the selected waiting tile, and clarify that opening waits for the shift. **AI execution:** centralize header presentation, add a static gold text glow for those two status families, and append the wait explanation to autonomous-shift messages. All direct selection waiting/centering updates use the same presenter so the glow clears for ordinary exploration, reading and centering. Existing tile feedback, 4.4-second shift tempo and opening sequence are unchanged; no extra animation is introduced, including for reduced motion. **Verification:** targeted status tests, full regression suite, content validation, static build and public-link checks run before publication with cached activity dates. No browser screenshot taken in this pass; visual acceptance remains with Babuni.dev.


## 2026-10-30 — Launch-readiness and server-access audit

**Babuni.dev asked:** check remaining launch gaps and explain direct agent/server access versus repeated manual server pulls/builds. **AI audit:** current source is clean; 37 test files, content validation, static production build and all 430 public URL/link checks passed. Current initial JS is about 120 KiB raw / 38 KiB gzip. Production dependency registry audit reported zero known advisories, not a complete security guarantee. No new browser/device or live VPS/load measurement performed. **Result:** code is ready for deployment preparation; SSH access, server-specific Nginx validation, DNS, HTTPS/renewal and live smoke/header/loading checks remain. Current CI tests/builds but does not deploy. **AI recommendation:** dedicated SSH deployment account and key, versioned static release upload and rollback, followed optionally by a manually triggered GitHub deployment workflow. These access/automation proposals are not configured or authorized as completed work. Existing Arcanite Brothers remains untouched. The local `.ssh` directory has no private key; no SSH session, key creation, new permissions or server change attempted. Update `deploy/README.md` with these distinctions and the current 41-project catalog count. Content curation and future visibility UI are not launch blockers for the already approved public catalog.


## 2026-10-31 — ActionEmotes #1 identity and public-source update

**Babuni.dev confirmed:** Buxbrew Charge is now ActionEmotes #1 and its public repository is `babunidev/ActionEmotes-1`; import its added documentation into the portfolio. **AI verification/execution:** verify public visibility and main branch, import only this project’s ten standard documents at `bb9bac59c88db3f05f824519eaaf2e37cb780e59`, replace the retired snapshot/source key, and update the display name, repository mapping and source-based action/emote summary/topics. Stable ID `buxbrewcharge`, existing public page paths and `BuxbrewCharge.webp` artwork remain, avoiding duplicate tiles or broken stable URLs. Refresh this repository’s verified commit metadata for the opening chronology and regenerate the connection report. Other repository snapshots are not refreshed. **Source limitation:** the README still describes the rename as proposed and the repository as retaining the former name; preserve its imported wording as source evidence while using the human-confirmed current identity in portfolio labels/links. Addon files/runtime behavior are not changed or tested. **Verification:** rename/source/artwork regression coverage, full tests, content validation, static build and generated page/link checks run before publication. No browser screenshot, VPS or DNS changes.


## 2026-10-31 — Import Action Emotes #1 final documentation baseline

**Babuni.dev supplied:** merged ActionEmotes-1 PR #1 and final commit `e475a45108753c9eda8de1e774e2ba95058d65c0`, requesting their revised documentation and outstanding `BuxbreCharge.toc` installation concern appear on the website. **AI verification/execution:** verify PR #1 is merged at that exact commit and publicly fetch all ten standard documents, replacing only this project’s snapshot. Its first-person history and documentation baseline now feed blooms/readable pages/readers; the prior proposed-rename wording is resolved by the new upstream README. Update verified activity metadata and add repository/review/commit links to the existing Project source module, explicitly stating that the historical filename remains unmodified and needs an installation check. Preserve stable project identity/artwork and all other repository snapshots. **Verification:** regression coverage, content validation, static build and all public page/link checks run before publication. No addon installation, in-game or filename change, browser screenshot, VPS or DNS action claimed.

## 2026-10-31 — Sampling and public-source migration

`projectKeywordPools` is the single nine-keyword catalog keyed by stable project ID. `WOW_ADDON_IDS` explicitly identifies add-ons independently of the broader WoW menu group. `topicLabelsForProject(id, random)` samples without replacement, guarantees the add-on cue when applicable and shuffles marker assignments. The grid chooses labels when a topic exploration starts; it does not sample on render frames or shifts. Existing reveal timers and same-exploration guards remain.

Morkahja, MorkahjaWorld and Babuni Admin now map to anonymously verified actual public repositories. Only their allowlisted standard Markdown snapshots were replaced. Ethera still maps to its public documentation edition. No private implementation content, AGENTS files, assets or code are imported; the rest of the snapshot cache remains unchanged.

## 2026-11-01 — Restored semantic source

The stable `guildchatai` ID now displays GuildChatBridge and maps explicitly to public `babunidev/GuildChatBridge` main. Only this new snapshot was fetched; the removed old repository is not re-imported or duplicated. The ten standard document modules are derived through existing shared composition. The catalog count is 42; supplied image mappings remain 41, with the existing optional-artwork fallback for the restored project.

## 2026-11-01 — Activity credential and failure boundary

The activity CLI resolves GITHUB_TOKEN, then GH_TOKEN, then the local github.com GitHub CLI login. CI never tries a local CLI credential fallback. Resolution stays in process memory; neither credentials nor response bodies enter generated JSON. Authenticated calls validate public repository identity/visibility before reading commit metadata. --require-fresh is mandatory in prebuild: missing auth or any failed source throws before cache writes and before Astro build. Explicit non-strict sync and offline preparation keep existing last-good fallback semantics. The existing build job passes its read-only GITHUB_TOKEN only on the build step.

## 2026-11-01 — GuildChatBridge portal image

**Babuni.dev supplied:** GuildChatBridge.webp in the local public portal-content folder, requesting its use for the restored project. **AI implementation:** Map the image to stable ID `guildchatai`; resize the 1254×1254 WebP to the existing 512×512 portal standard and encode at quality 88. Preserve the supplied composition and the source file, existing circular mask, title, bubble behavior and project status. No replacement artwork, layout or interaction change was proposed. All 42 active projects now have portal artwork. **Verification:** WebP container/size and existing artwork-mapping regression checks, content validation and production build; no new physical-device acceptance or addon-runtime test is claimed.

## 2026-11-01 — StealthEmotes semantic continuity

Stable ID `amazin` displays StealthEmotes and connects to `babunidev/StealthEmotes` main. The prior amazin snapshot is removed and only the newly verified public standard-document snapshot replaces it. Project count stays 42 and supplied portal artwork stays Amazin.webp. Menu, module composition and artwork binding remain keyed by stable ID.

## 2026-11-01 — LevelUpAnnouncer mapping

Semantic ID `buxbrewding` now displays LevelUpAnnouncer and maps to public `babunidev/LevelUpAnnouncer` main. Only its snapshot replaces the former BuxbrewDing cache entry. Existing module composition, menu grouping, artwork path and project count remain; no new tile identity or runtime alias is needed.

## 2026-11-01 — ResistInsight mapping

Stable ID `buxbrewresist` now displays ResistInsight and maps to `babunidev/ResistInsight` main. Only its public standard-document snapshot replaces the former BuxbrewResist entry. The existing artwork path, WoW group, project count and ResistForever mapping remain. Source links use the newly pinned revision.

## 2026-11-01 — ActionEmotes #2 source mapping

Stable ID `buxbrew` now displays ActionEmotes #2 and maps to `babunidev/ActionEmotes-2` main. Its former Buxbrew snapshot is removed. Existing BuxbrewAddon.webp, WoW menu grouping, module composition and project count remain. ActionEmotes #1 uses its separate existing ID `buxbrewcharge`; the character-story ID is unaffected.

## 2026-11-01 — Battle Emotes Legacy mapping

Stable ID `roar` now displays Battle Emotes Legacy and maps to `babunidev/BattleEmotesLegacy` main. Only its former roar source snapshot is replaced. Stable ID `roarr` still maps to `babunidev/roarr`; installed names inside source documents do not determine portfolio identity. Artwork and project count remain unchanged.

## 2026-11-01 — Battle Emotes mapping

Stable ID `roarr` displays Battle Emotes and connects to `babunidev/BattleEmotes` main; its old roarr snapshot is replaced. Stable ID `roar` continues to connect to BattleEmotesLegacy. Artwork paths, module composition, project count and menu grouping stay unchanged. Current manual source notes distinguish both display names from installed ROARR identifiers.

## 2026-11-01 — MultiActionEmotes mapping

Stable ID `roarrunlimited` displays MultiActionEmotes and maps to `babunidev/MultiActionEmotes` main. Only its previous ROARRunlimited snapshot is replaced. The separate BattleEmotes and BattleEmotesLegacy mappings remain. Artwork, project count and common module composition are unchanged; strict production activity is rerun against the replacement public source.

## 2026-11-01 — RoarGuildAddon source mapping

Stable ID `roarguild` connects to `babunidev/RoarGuildAddon` main. Its former RoarGuild snapshot is removed and replaced only with this repository’s standard public documents. The display name, artwork, WoW group and project count stay unchanged; `roar-guild-and-community` is unaffected.

## 2026-11-01 — RoarSoundEffects connection

Stable ID `roarsounds` now displays RoarSoundEffects and maps to `babunidev/RoarSoundEffects` main. Its former ROARSounds snapshot is replaced only with this source’s standard documents. Artwork, project count, WoW grouping and related-project mappings are unchanged. Strict activity refresh now addresses the new canonical source.

## 2026-11-01 — EmoteTrigger source mapping

Stable ID `roaremotetrigger` displays EmoteTrigger and connects to `babunidev/EmoteTrigger` main. Its old ROARemoteTrigger snapshot is replaced only with this source’s standard documents. Artwork, project count, WoW grouping and RoarGuildAddon mapping are unchanged. Runtime filenames in documents are not used as project identity.

## 2026-11-01 — RoarGuildAddonWrath connection

Stable ID `roaremotetrigger` now displays Roar Guild Addon Wrath and maps to `babunidev/RoarGuildAddonWrath` main. Its intermediate EmoteTrigger snapshot is removed and replaced only with this repository’s ten standard documents. Artwork, project count, keyword sampling and RoarGuildAddon connection remain. The second rename reuses the same semantic identity.

## 2026-11-01 — Preserve activity text without inventing state

`headerActivity` returns the supplied status text unchanged, using anchored shift/wait detection only for emphasis. The grid’s existing queued-transition paths remain responsible for emitting “Waiting for shift to finish”. Removing the formatter’s unconditional sentence requires no new state or queue/movement changes.


## 2026-11-01 — Saturated entrance reservation rule

The renderer uses 42 semantic project IDs plus three renderer-only neutral IDs. ProjectPlacement.stageEntrances reserves the current visible identities and preassigns the incoming offscreen source before movement. When all capacity identities are reserved, it may reuse the departing source's identity if no continuing visible tile or pinned selection owns that identity, and if no other entrance in the same round has reused it. This preserves uniqueness in an exactly saturated viewport after settlement without renaming a tile as it lands.

finishEntrances still follows DOM-resident settlement, history append and the final sync. Existing source-coordinate history, portal-node transfer and the 4.4-second shift are unchanged. Viewports displaying more stones than unique identities can still contain necessary real-project repeats.

## 2026-11-01 — Folder-index document modules for character archives

`AmberbrewStory` (formerly `BuxbrewCharacterStory`) is the explicit exception to the ten-standard-file repository import. The repository sync validates public visibility, pins one commit, retrieves its recursive Git tree and imports Markdown only from the nine approved folders plus four root reference files. Existing standard Markdown is deduplicated. Binary media, hidden files, unapproved folders and Markdown-discovered URLs are not fetched.

Build preparation transforms the 40 source documents into individually addressable `/_project-docs/` assets and compact metadata. `indexedCharacterStoryFolders` creates nine `document-list` modules from that index; the Docs index also includes the four root references. Empty Assets retains links to its real subfolders. The browser downloads the selected project's small metadata only, and fetches full Markdown when a file is clicked in the reader. Requests are limited to explicit same-origin asset path patterns, with abort/retry on navigation. Existing per-project source modules and 8-card small-bloom selection remain unchanged.

## 2026-11-01 — Amberbrew Story semantic identity migration

The catalog now uses `amberbrew-story` as the sole project ID and **Amberbrew Story** as its display name. The old `buxbrew-character-story` identifier was replaced throughout the project catalog, menu group, topic pools, connection mapping, and tests. The same catalog position and `/portal-content/BuxbrewCharacter.webp` remain, so the tile retains its original artwork and shift behavior. On-demand module generation now writes `/_project-modules/amberbrew-story.json`; public project pages use `/projects/amberbrew-story/`. The repo's pinned Markdown cache remains keyed to `babunidev/AmberbrewStory`, with all 40 documents and nine folder-index modules unchanged.

## 2026-11-04 — Roadmap reconciliation and local admin integration

Babuni.dev requested an accurate remaining-work list and assessment of Babuni.admin. AI reconciled the active roadmap with recorded operator deployment checks and reviewed the admin's public revision `ef2d1c1`. The local-only portfolio workspace remains non-operational; outbound publishing is planned. The new ADMIN_INTEGRATION plan separates existing full static releases from proposed targeted document publishing, coherent output dependencies, release verification and visibility controls. Deployment orchestration belongs in Babuni.admin. Live loading and interaction measurements remain open; content completion is not a gate. No application behavior, upstream snapshots, server configuration or production release changed. Verification: documentation consistency and repository diff review; no new runtime, device or live performance result claimed.


## 2026-11-04 — Two-repository integration boundary

Code review of admin `17f8f5e` confirms no active GitHub/publishing capabilities or portfolio editor routes. Website source inputs, prepared Markdown/index, composed JSON and static HTML are separate layers; a reader upload alone cannot update them. See [ADMIN_INTEGRATION](ADMIN_INTEGRATION.md) for concrete source ownership, identity mapping, missing contracts and acceptance slices. Proposed discovery, targeted generation, revision-aware content and release artifacts are unimplemented; static full-build publishing requires no public admin backend.

## 2026-11-25 — Projects menu by activity, About link cards

`src/scripts/site-navigation.ts` orders the menu with `projectsByActivity` (connected repository's newest branch-head commit from `src/generated/project-activity.json`, newest first, unconnected projects last in catalog order) and labels each entry with `updatedLabel`. `src/lib/project-groups.ts` and `groupedProjects` are removed; the 2026-10-28 note about them is historical. The activity snapshot is refreshed by `activity:sync --require-fresh` in `prebuild`, so the order is as fresh as the last production build.

`renderDocument` turns a paragraph of the form `![](/about-links/<name>.webp)` + `**[Title](url)**` + text into one `a.link-card`. The image path must match `^/about-links/[a-z0-9-]+\.webp$`, so only the site's own thumbnails load; imported documents keep the explicit-media policy.

## 2026-11-25 — Sign-up modules

`signup` is the sixth module kind. `safeSignupUrl` (`src/lib/project-modules.ts`) allows only `https://<account>.eo.page/<slug>`; it is checked by `moduleHasContent`, by `scripts/content-tools.mjs` and again by `renderSignup` (`src/scripts/module-signup.ts`) before a frame exists. `renderModulePreview` needs no branch: a sign-up card falls through to title, preview and Read more. `openDetail` appends the preview and `renderSignup`'s button; the press creates `iframe.signup-frame` with `sandbox` set before `src`. `stopPlayers` now lives in `module-preview.ts` and resets only frames marked `data-player="video"`. The frame is cross-origin: Escape pressed inside it does not reach the reader, so the project icon and the backdrop remain the ways out. The integration required no runtime script, dependency or HTTP header changes.

Revised later on 2026-11-25: for a `signup` module at big depth, `renderModulePreview` replaces the card's content with `renderSignupCard`, which returns the form frame and a visually hidden `.bloom-read-more.signup-enter` button, so the grid's keyboard items, deep links and focus returns keep working; no panel click handler is attached. A `ResizeObserver` lays the frame out at box size ÷ `signupScale` and scales it down when the card is under 440 px. In `grid.ts`, `anchorHidden()` sets `.is-big-bloom-form` on the surface while the selected big-bloom card is a sign-up, which hides the anchor tile and removes it from the keyboard items; `finishDeepLink` and the card tap skip the reader for sign-up cards.


Later the same day, `documentSections` (in `src/scripts/document-reader.ts`) groups the top-level Markdown tokens of every interactive render into `section.document-section` cards, split at the document's main heading level (the next level when the only top heading is a leading title). Non-interactive bloom previews render without sections. Heading anchors and link resolution are unchanged.

## Browser Back/Forward (2026-12-14)

`src/lib/grid-history.ts` keeps browser history in step with the living grid. `grid.ts` reports the **settled** step (`GridView`: grid, small bloom, big bloom with its leading card, reader with module and document, or About) when a small bloom has opened, a big bloom has settled, the big bloom returned to small, the reader opened or closed, or a closed bloom is idle on the grid. Panning, shifts, hover and redraws never report.

- **Entries:** a deeper step or a different project is `pushState` with the step's shareable hash (`#project=…`, `&bloom=big`, `&read=…&doc=…`, `#about`; the grid itself has no hash). Each entry stores its index and the trail of earlier steps, so this also works after a refresh.
- **Closing inside the site** (close button, Escape, project icon) steps back with `history.go()` to the entry that already shows the shallower step, so Back never reopens what was just closed. Reports that arrive during that traversal wait for its `popstate`. If no such entry exists (arrived by a link), the current entry is replaced instead.
- **Back/Forward** (`popstate`): `showView` moves the grid to the entry's step along the visitor's own paths: closing the reader, `requestSmallBloom`, `requestBigBloom`, `stopSelection`, or for anything else a replay through the deep-link path (`openProject` → `continueDeepLink` → `finishDeepLink`, which now also honours an internal `card` for the big bloom's leading card). Shifts keep their tempo; nothing is skipped.
- **Replays** (a shared link, a refresh, Back/Forward, a hand-typed hash) replace the current entry instead of pushing, until the target is reached, a dead end ends it, or 15 s pass. One Back from a shared link therefore returns to the page the visitor came from.
- `clearDeepLink` no longer edits the address bar; the history controller owns it. A `hashchange` without the controller's state (typed by the visitor) is adopted as a new entry and replayed.
- Tests: `tests/grid-history.test.mjs` (simulated history). Verified in headless Chrome on the dev server: open, deepen, Back ×3, Forward ×3, Escape, About, and shared-link arrival.

## RSS feeds (2026-12-14)

`src/lib/feeds.ts` turns the published development journals (`journal` modules) and changelogs (`changes` modules) into RSS 2.0 at build time; `src/lib/server/project-feeds.ts` reads them through `moduleBody`, so only already-published documents are used.

- **Entries:** every `##`/`###` heading that contains a valid `YYYY-MM-DD` date, with the text up to the next heading of the same or higher level. Undated headings ("Unreleased") and their text are skipped; no date is ever invented. Headings inside code fences are ignored. Titles lose the date; excerpts are plain text, at most 320 characters.
- **Duplicates:** a changelog entry is left out when the same project's journal has an entry on the same day.
- **Feeds:** `/rss.xml` (all projects, newest 60) and `/projects/<id>/rss.xml` (newest 40) for each project with at least one dated entry. Order is newest first, stable within a day; `lastBuildDate` is the newest entry's date, so an unchanged build gives identical files. GUIDs are `https://www.babuni.dev/#<project>/<kind>/<date>/<title-slug>` (not permalinks); items link to the module's reader in the living grid.
- **Discovery:** `SeoHead` adds `<link rel="alternate" type="application/rss+xml">` for the workshop feed on every page and the project feed on that project's reading pages. The homepage lists projects with a feed in `<meta name="babuni-feeds">`; journal and changelog readers in the grid then show an RSS button beside the share button. About mentions the workshop feed.
- Tests: `tests/feeds.test.mjs`. `xmllint` validated all 25 feeds of the build.

## Full-content search (2026-12-14)

- **Index (build):** `src/lib/server/search-index.ts` reads every published module of a project (previews, link labels, image captions, Markdown bodies and every document of a folder reader, only from `public/_project-docs/`), turns it into plain text and cuts it at headings. `src/pages/search-index/[project].json.ts` writes one shard per project: module titles plus `[module, doc, docTitle, heading, text]` sections. About 6 MB in all, 1.9 MB compressed; nothing loads until search is opened.
- **Search (browser):** `src/lib/site-search.ts`. Text is folded to lower case without accents, keeping one character per character so match positions map back to the original. Every query term (two letters or more, at most six) must appear in the section, its titles or the project name; titles and names weigh more than body text. At most three hits per module or document, 40 in all. Excerpts of about 180 characters around the first match, with every occurrence marked.
- **Panel:** `src/scripts/site-search.ts`, opened by the magnifier in the header. Shards load six at a time and results refresh as each arrives. Results are built from text nodes (no HTML from the index is inserted). Choosing a result calls the grid's `showView` with a reader step, so it opens the exact reader and folder document through the visitor's normal path and gets ordinary Back/Forward entries. Keyboard: Arrow Down into the list, arrows between results, Enter opens the first, Escape closes.
- **Missing page:** `404.html` has a search form that loads `/?q=…`; the panel opens with that query and removes `q` from the address.
- No query is sent anywhere or counted. The Projects menu stays as direct navigation.
- Tests: `tests/site-search.test.mjs`. Verified in headless Chrome on the dev server at desktop and phone size: results with marks, 27 shards loaded only after opening, a result opens its reader, `?q=` opens the panel.

## Share links with previews (2026-12-14)

Messengers and social sites never see a URL fragment, so `#project=…` links all previewed as the homepage. Share buttons now hand out server-readable links:

- `/s/<project>/` — the project tile (small bloom). Shared from a share button on the selected tile while its small bloom is open (`highlightSelection` in `grid.ts`).
- `/s/<project>/<module>/` — the big bloom led by that card (share button on each big-bloom card).
- `/s/<project>/<module>/read/` (+ `?doc=<path>` for a folder document) — the reader (share button in the reader).

Each is a static page (`src/components/ShareRedirect.astro`, routes in `src/pages/s/`) with Open Graph and Twitter tags (`summary_large_image`), `noindex` and a canonical link to the matching `/projects/` reading page. A small inline script replaces it with the grid link (`location.replace`, so no extra history entry); without JavaScript it links to the reading page. Old `#project=…` links keep working.

The grid link contract gains `card=<module>` for a big bloom without a reader (`grid-deep-link.ts`); Back/Forward entries now record it too.

Preview images: `src/lib/server/share-preview.ts` draws a 1200×630 JPEG per project with `sharp` (already installed with Astro): the project's engraved tile in its pastel colour with the portal artwork, and the project name and summary. Module and reader links reuse their project's image and carry their own title and summary in the tags. One image per project (27, about 2 MB) instead of one per module (333, 77 MB as PNG) keeps releases small, because every release copies changed files.

Tests: `tests/grid-history.test.mjs` (card round trip); headless Chrome on the built site: reader, card and tile links land on the right step with no extra history entry, and the tile share button appears.

## Contact form (2026-12-14)

About's "Write to me" section gets a form from `src/scripts/contact-form.ts`, placed after that section's paragraphs by `module-detail.ts` (the reader turns Markdown `##` into `h3`, so both levels are searched). It posts a message, optional reply address and spam-trap field to the same-origin contact endpoint. Nginx forwards validated, size-limited requests to a local Python delivery service. The service refuses unexpected origins, invalid or oversized input and malformed reply addresses, rate-limits in memory, builds every mail header itself (the visitor's address is used only as a validated Reply-To) and returns `sent` only after the SMTP server accepted the mail. Authentication settings are supplied through protected server-side configuration. The service runs as a restricted systemd DynamicUser with a read-only system and stores nothing. `PUBLIC_CONTACT_FORM=false` at build time removes the form and the section, for when the service is taken down.
