# SleighSignal — Technical architecture & data contract

**Status:** Proposed, not implemented. Decisions in this document are reviewable. See [Product blueprint](PRODUCT-BLUEPRINT.md) and [Delivery plan](DELIVERY-PLAN.md).

## 1. Architectural principles and constraints

A static, client-side seasonal experience with pre-generated data and zero required runtime APIs. Pages distributes a versioned snapshot; every browser derives the same mission from the UTC clock, not from frequent GitHub commits, a polling API, or a websocket. This is deterministic live simulation, not live GPS. UI, clock, simulation, content, and rendering are separately testable. Prefer the smallest architecture meeting the experience; no SSR, database, serverless functions, GitHub token, secrets, external tiles or paid SDK at runtime.

### Proposed stack (pin exact compatible versions in foundation PR)

| Concern | Choice | Rationale |
| --- | --- | --- |
| Application | React + TypeScript + Vite | Static build, reusable UI, typed contracts |
| CSS | CSS custom properties + CSS Modules | Tokenized design, predictable scope, few dependencies |
| Navigation | React Router hash routing or small typed hash router (choose one in spike) | No server rewrite needed, direct URL works |
| Shared state | React external store/hooks + pure selectors | One clock snapshot, separate local view state, no per-frame React tree rerenders |
| Earth | Three.js WebGL2 renderer, custom sphere and lines; evaluate React Three Fiber only if it reduces complexity | Original globe with static map assets; lazy-loaded |
| Lite | SVG geographic projection + accessible DOM route/stop list | Reliable fallback without WebGL; same state |
| Geospatial | d3-geo or equivalent small functions; independently tested spherical interpolation | Antimeridian-safe projection, latitude/longitude handling |
| Content | JSON + schema validation (Zod or JSON Schema) | Versioned season, city and dispatch files, static reproducibility |
| Persistence | Versioned localStorage for preferences/stamps; Cache API for offline assets after PWA phase | No personal accounts; safe failure on blocked storage |
| Test | Vitest, Playwright, axe, TypeScript, ESLint, build/asset budgets | Deterministic behavior and cross-browser regression coverage |
| Ops | GitHub Actions, Pages artifact, tags/releases, optional Codespaces | Entire project managed through GitHub; no second host |

Three.js WebGLRenderer requires WebGL2; a WebGL capability test and context-loss handling are mandatory. Use standard browser APIs rather than making WebGPU a dependency. Future optional WebGPU path only after compatibility/performance evidence.

## 2. Logical system

    GitHub repo (reviewed data + source + original assets)
          |
          | GitHub Actions: validate schema, generate route, lint, test, build
          v
    GitHub Pages (static index, hashed chunks, season manifest, data, textures)
          |
          v
    Browser: load + validate manifest -> MissionClock -> pure deriveMission()
          |                                       |
          |                                       v
          |                               immutable snapshot
          |                   +-------------------+-----------------+
          |                   v                   v                 v
          |                Tracker / radar    ETA / timeline    Dispatch / passport
          |                   |
          v                   v
    optional cache        renderer adapter (3D or lite)
    local preferences     camera and view state isolated

Renderer receives position samples and waypoint arrays; it is not the source of truth. Clock publishes one UI-level tick/second while renderer interpolates at requestAnimationFrame only when visible. Pause animations when document hidden, resample current clock on return. Abort optional loads when navigating. Workers only for genuinely expensive route generation/index/mesh processing, never mandatory for core.

## 3. Repository structure (target, not created by this PR)

    .github/workflows/
      ci.yml                 # PR lint/types/data/unit/e2e/build/size
      pages.yml              # main-only artifact build/deploy, manual dispatch
    docs/
      PRODUCT-BLUEPRINT.md
      ARCHITECTURE.md
      DELIVERY-PLAN.md
      adr/                   # architecture decision records
    public/
      assets/                # optimized images, textures, icons, fonts/audio
      data/
        index.json           # current/archived season descriptors
        seasons/2026.json    # immutable versioned release payload
        cities.json          # stable public city IDs, coordinates, tz, aliases
        stories/             # optional lazy-loaded editorial content
      manifest.webmanifest   # PWA phase
    scripts/                 # reproducible data import/build/validation
    src/
      app/                   # bootstrap, routes, error boundaries
      components/            # primitives, shared accessible shell
      design/                # tokens, typography, layout, themes
      core/
        clock/               # real/rehearsal/replay adapters
        simulation/          # pure trajectory, totals, events, progress
        geo/                 # interpolation, distance, projection
        data/                # schemas, loading and validation
      features/
        tracker/ radar/ eta/ dispatch/ replay/ village/ passport/ arcade/ tv/
      renderers/
        globe3d/ lite2d/
      storage/
      content/
      i18n/
    tests/                   # fixture routes, integration, browser, visual
    THIRD_PARTY_NOTICES.md
    README.md
    LICENSE                  # preserve existing AGPL-3.0

Data inputs and transformation scripts are reproducible, source pinned with hashes and licenses. Build outputs generated, not committed unless a small reviewed data output is intentionally vendored. One canonical season data source; separate immutable version/hash for each published change (index points to versioned file, e.g. 2026.v1.json). No hotfix silently mixes schema/data versions. Story files validated separately. Use static import/bundled URLs or import.meta.env.BASE_URL for asset paths. Avoid root-absolute asset references.

## 4. Clock, phases and UTC mission contract

### Proposed 2026 timeline (subject to route validation)

- Preparation: 2026-12-01T00:00:00Z.
- Launch sequence: 2026-12-24T03:30:00Z.
- Launch from North Pole: 2026-12-24T04:00:00Z.
- First Pacific waypoint (e.g., Kiritimati): target around 2026-12-24T04:15:00Z (18:15 local UTC+14).
- Westward through Oceania, Asia, Europe/Africa, Americas, then far-west Pacific (e.g., Pago Pago; visit during local Dec 25 early morning).
- Return to North Pole: 2026-12-25T15:00:00Z.
- Archive: 2027-01-01T00:00:00Z.
- This is an illustrative 35-hour fiction, not a validated final route. Final times and order must be checked against local Dec 24 evening–Dec 25 early morning (proposed 18:00–06:00) per stop using IANA zones, including half/quarter-hour offsets and International Date Line. Any intentional exceptions documented. Origin/return are special stops, not local delivery windows. Do not use naive longitude as timezone.

Persist absolute epoch milliseconds and serialize UTC ISO timestamps. Use Intl.DateTimeFormat with IANA zone for display, explicit calendar/date parts for local window checks, and locale-aware number formatting. Use a fake Clock interface for unit tests.

- Real mode: anchor Date.now() to performance.now() at start, monotonic interpolation between samples; re-anchor on focus/resume and material wall-clock drift, not every frame. Explicitly use the device clock, which may be inaccurate; don't claim network-synced precision. Recompute on timezone/clock changes; display “Device clock” and help if obvious anomaly. No server time endpoint required.
- Rehearsal/replay: independent virtual epoch with speed and pause; clamp between launch/return, stop at end; scrubbing changes absolute time, not state by mutating counters. Rehearsal may restart; replay selects archive. Real mode never changes when virtual time scrubs.
- Compute all phase thresholds from the manifest. Do not use local midnight for season changes. After return clamp completed counts; before launch zero. If no new manifest, retain prior archive and honest next-date unknown. If cached manifest offline, show version and offline indicator, calculate from device clock; if no validated data, show unavailable + demo option.

### Season data schema (illustrative; schemaVersion: 1)

    {
      "schemaVersion": 1,
      "seasonId": "2026",
      "revision": "2026.v1",
      "preparationAt": "2026-12-01T00:00:00Z",
      "preflightAt": "2026-12-24T03:30:00Z",
      "launchAt": "2026-12-24T04:00:00Z",
      "returnAt": "2026-12-25T15:00:00Z",
      "archiveAt": "2027-01-01T00:00:00Z",
      "plannedGifts": 0,
      "route": [],
      "dispatchEvents": []
    }

The empty route and zero gifts above are placeholders, intentionally invalid for a released active season. CI validates against actual release data. Each waypoint has id, cityId (or special origin/return), arrivalAt, departureAt, deliveryWeight (nonnegative integer; zero for special stops), etaWindowMinutes, optional storyId and event references. City record: stable id, name, country/region, lat [-90,90], lon [-180,180), IANA timeZone, aliases, optional population/region metadata and source. Dispatch: id, at, kind, messageKey/text, optional waypointId. Locale content uses stable keys. No visitor data in manifest.

Validation: unique IDs, resolved refs, finite coordinates, valid timezone IDs, launch <= arrivals <= departures <= next arrival <= return, special origin/return at boundaries, positive travel times for different coordinates, weights sum exactly to plannedGifts (>0 for production), local visit windows or reviewed exceptions, ordered events within relevant phase, supported schema and season version, bounded counts and payload sizes. Route generation must be deterministic from pinned city data, explicit regional ordering and stable tie-breakers; no unseeded randomness. Build once, ship same route to everyone. Initial goal 150–300 reviewed stops across represented regions, optional 1,000+ catalog destinations in later release after validation; quality not count is launch gate. Support city aliases/non-ASCII matching with normalized search and country disambiguation. Geographic coverage is broad, not a claim to every town or household.

## 5. Mission engine and invariants

Pure function deriveMission(season, epochMs) returns phase, active leg/stop ID, previous/next, position lat/lon/altitude visual, elapsed/remaining, gift total, completion percentage, heading/distance where valid, current dispatch, next arrival and visited IDs. Binary search sorted timestamps (O(log n)), prefix sums for cumulative weight/distance; no per-frame traversal of every stop. Exact boundary semantics: dwell [arrival,departure), leg [departure,nextArrival), at return complete. UI snapshots and renderer sample same clock.

- Position: spherical unit-vector interpolation on great-circle legs; handle coincident, near-antipodal, poles and antimeridian without NaN or map wrap jumps; choose deterministic intermediate waypoint for ambiguous antipodal leg. Geographic interpolation is independent of visual altitude or camera. Split 2D paths across date line and clip far-side markers on globe. Precompute geometry to reduce CPU.
- Progress: completed delivery weight / plannedGifts for delivery progress, distinct from elapsed mission time or distance. At dwell increment using bounded deterministic fraction of weight with integer floor (zero-duration dwell credited on arrival). No gifts in transit; prefix sums + interpolation; at return exactly total. Before launch zero. For display label gifts as simulated; do not source unsupported precise demographic counts. Counter monotonic in forward time; replay scrub can intentionally decrease.
- ETA: planned arrival and explicit uncertainty window (e.g. +/- 15 minutes configurable by stop). Use city zone; date and AM/PM or 24h, distinguish already visited vs next vs planned. City not on route may map to nearest eligible waypoint with region and distance label; if too distant (proposed max 250 km, tune after coverage test) say no estimate. No per-home tracking, exact address, guarantee or device location request.
- Bearing, distance, speed derived from planned geometry/time, hide during dwell or invalid pole headings; label simulated, round appropriately. Decorative magic reserve/reindeer health driven by authored bounded events, not fabricated sensor feeds or alarming safety messages. No fake audience count, no external weather dependence.
- Dispatch feed deterministic event IDs; at seek show events up to cursor, no replay of old sounds on load; cap recent items and announce only meaningful new changes once. Update counters without flooding screen-reader live regions.
- State ownership: session mode, selected city, layer visibility, quality, audio, camera lock are view state; simulation snapshot only from pure engine. Local stamps store only public city IDs + season/mode and local achievement flags.

## 6. Rendering, assets and performance

Static Natural Earth data (public domain per published terms) simplified at build time; courtesy attribution and reviewed geographic boundaries. Original authored Earth styling, derived textures or properly licensed NASA/other sources only after license review; no reliance on public tile services or unverified imagery. Self-host essential assets. Use lightweight globe geometry, low-res texture first, lazy optional higher detail, instanced/clustered markers, capped device pixel ratio, constrained shadows/postprocessing, dynamic resolution and optional atmosphere. Use WebGL2 context-loss fallback, no forced reload; allow manual 2D/Lite setting and persist it. A low-power device starts Lite or auto-downgrades based on capability and measured frame pacing, with user override. No heavy models/audio on startup, no live video. Prefer compressed AVIF/WebP with fallback, SVG for icons, WOFF2 subset fonts; compressed geometry/textures only if measured benefit.

Proposed budgets (measure before release, not achieved yet):

| Metric | Target |
| --- | --- |
| Initial essential HTML/CSS/JS + manifest + lite map | <= 300 KB transferred compressed on clean cache, including UI; enforce build report |
| Standard first visit after 3D load | <= 1 MB transferred, optional higher quality lazy and opt-in; track total bytes/session |
| Optional individual asset | <= 1 MB preferred; no huge media bundled |
| Published dist | <= 25 MB target, hard project gate <= 50 MB |
| LCP / INP / CLS | <= 2.5s / <= 200ms / <= 0.1 at p75 when measurable; lab checks approximate, no analytics by default |
| Rendering | aim 60 FPS desktop and stable 30 FPS midrange phone, Lite if misses; profile on real devices |
| Route update | one semantic tick/sec, smooth frame samples; idle tab no rendering |

GitHub Pages currently documents a 1 GB published-site cap and 100 GB/month soft bandwidth limit, plus potential rate limiting and a ten-minute deployment timeout. A 1 MB first-load footprint would consume ~100 GB at ~100,000 uncached visits, before other assets/traffic; 300 KB Lite-only ~333,000 uncached visits at that footprint. Illustrative decimal calculations, not traffic guarantees, concurrency limits or permission to exceed quotas. Caching can reduce repeat transfer but not first-visit load. At 10 MB per visitor only ~10,000 visits reach the same nominal bandwidth. Design Lite-first; profile transfer in CI; avoid heavy assets and automatic polling. If actual reach requires more than Pages supports, seek GitHub guidance and explicit owner decision about a CDN/alternate hosting, which would revise the GitHub-only constraint. Do not claim millions of concurrent users or abuse Pages as a CDN. For launch, no destructive/unsolicited load testing against Pages.

## 7. Progressive offline/PWA and resilience (P1)

Install optional service worker after stable core. HTTPS and project-subpath scope. Precache shell/lite assets; cache versioned data and hashed assets, network-first for index/HTML with timeout, validated cached index fallback, retain previous usable cache until new app + compatible data committed. Do not cache opaque cross-origin requests, arbitrary queries, private data, or large optional textures automatically. Offline first-ever visit is not possible. Display offline/cached manifest revision, use device clock for fictional mission; do not call it live data. Show “update available” rather than forced mid-flight reload. Version cache and local storage migrations; tolerate quota and disabled storage. Test install/update/fresh offline/cached offline, cache rollback and incompatible schema. Scope cache keys to app; clear only own caches/data. Do not imply Pages can schedule push notifications from server.

## 8. Privacy, security and licensing

Public repo, public static assets; assume every byte is inspectable. No secrets in client, no calls to GitHub API from runtime, no embedded credentials, no arbitrary HTML injection, no user-generated public content, no personal information. Validate data and URL state, render text via React escaping, sanitize any future formatted content, restrict external links (noopener), use secure contexts, no arbitrary third-party script/CDN. Consider a tested CSP meta tag for static hosting; GitHub Pages does not give arbitrary response header control, document limitations. Dependency lock, audited updates, minimal permissions, SHA-pin third-party Actions, no privileged pull_request_target checkout, deploy only trusted main commits and enforce environment protection when available. Track licenses and asset provenance; maintain AGPL-3.0 and attribution notices; expose source repository link. Check font/model/music license compatibility; do not relicense third-party content. Respect provider privacy terms, no in-app tracking. Device storage reset visible. No precise location, payment, accounts, or identifying data collection.

## 9. CI/CD and deployment

1. Foundation PR introduces package/lockfile, pinned supported Node LTS, Vite base '/North-Pole-GPS/' (or derive configured Pages base, test project path), static build to dist. Hash routes avoid Pages deep-link 404. Test 404 and reload, all paths scoped. No custom domain assumed.
2. Pull requests run npm ci, lint, typecheck, schema/content/asset checks, unit tests, build, Playwright Chromium/Firefox/WebKit and accessibility smoke; attach screenshots and build artifacts. No PR deploy to public production or secret exposure.
3. Main-only release workflow: checkout, install, verify, build, configure-pages, upload-pages-artifact (dist only), deploy-pages with protected github-pages environment; minimal contents:read, pages:write + id-token:write only deploy job, concurrency group, explicit manual trigger restricted to main. Pin reviewed action versions/SHAs; verify at implementation.
4. Owner enables Settings > Pages > Build and deployment > GitHub Actions (not performed by plan PR). Expected default URL after successful deployment: https://dovvnloading.github.io/North-Pole-GPS/ ; not yet a confirmed running site.
5. Smoke-test deployed route, reload, assets, mobile, Lite, rehearsal, version and disclaimer; tag/release known-good commit + season revision, store reproducible build metadata. Roll back via revert or build verified previous commit and deploy with approved main workflow, not force-push; verify data/service-worker compatibility.
6. Annual data refresh: update versioned season data, validate timezone/route and regression fixtures, rehearse end-to-end, publish before flight. No scheduled per-minute build; schedules may be used for pre-season validation, never tracking correctness.

## 10. ADR decisions and open spikes

- ADR-001 Pages-only deterministic engine (proposed).
- ADR-002 3D renderer + equivalent Lite route list; spike globe stack, asset payload and performance before finalizing.
- ADR-003 UTC absolute schedule and IANA display; evaluate route generation and region windows, no exact household claims.
- ADR-004 Privacy by default; offline opt-in quality and versioned storage.
- ADR-005 AGPL-3.0 preserved, asset license manifest; brand/trademark checks pending.
- ADR-006 PWA after core, hash routing; choose router/dependencies and validate Pages subpath in foundation.
- Open: final launch calendar/route weights and catalog license, specific font subsets and art asset licenses, measured budgets, first browser/device matrix, Pages settings/limits at release, name clearance. All are review gates or spikes, not blockers to planning.

## References (verified 2026-11-29)

- GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Custom Pages workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Pages source configuration: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Vite deployment: https://vite.dev/guide/static-deploy
- Three.js WebGLRenderer: https://threejs.org/docs/pages/WebGLRenderer
- Natural Earth terms: https://www.naturalearthdata.com/about/terms-of-use/
- Accessibility: https://www.w3.org/TR/WCAG22/
