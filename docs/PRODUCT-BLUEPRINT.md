# SleighSignal — Product & experience blueprint

**Status:** Draft for review · **Version:** 0.1 · **Date:** 2026-11-29  
**Repository:** North-Pole-GPS · **Owner decision:** pending approval  
**Companion documents:** [Architecture](ARCHITECTURE.md) · [Delivery plan](DELIVERY-PLAN.md)

> The world is waiting. Follow the magic.

## 1. Product thesis

SleighSignal (working name) is a free, open-source, browser-based Christmas experience: the wonder of a holiday film meets the instrumentation of a space mission. A fictional North Pole Telemetry Network brings Santa's annual journey to life. The globe, route, narrative, collection, and play experiences all share a single time-driven world; this is not a collection of disconnected widgets. Callsign SANTA-01. Keep the GitHub repository name North-Pole-GPS. The brand is proposed, not trademark/domain cleared. No association with NORAD, Google, or any official tracker.

### Goals and non-goals

- Offer an instant answer to “Where is Santa?” and “When might he reach my city?”, then let visitors explore at their own pace.
- Deliver a cinematic, geographic, family-friendly experience on phones, tablets, desktops, and TVs; no installation, login, paid key, backend, ad network or mandatory geolocation.
- Be understandable to a child and interesting to adults: approachable default language, optional flight detail.
- One coherent annual simulated mission, synchronized across visitors with reasonably accurate device clocks. Clearly label simulation and rehearsal/replay; no actual GPS, live camera, official tracking feed, invented audience counts, or claims of factual gift counts.
- Design for repeat visits before, during, and after Christmas. Make the experience accessible and responsive without depending on a GPU.
- Architecture must build and deploy wholly via GitHub Actions and GitHub Pages. Open-source project, existing AGPL-3.0 remains intact. Do not promise unlimited global traffic, physical realism, a networked multiplayer world, exact household ETAs, or production cloud services.
- 2026 is a candidate first season, not an unconditional deadline. Prioritize a reliable polished core over shipping all ideas at once.

### Audience and jobs

| Audience | Primary job | Design response |
| --- | --- | --- |
| Children and families | Where is Santa? What is happening now? | Big location + arrival window; friendly language; no data collection |
| Holiday enthusiasts | Explore a believable Christmas world | Original atmosphere, lore, city stories, dispatch events |
| Geography/aviation fans | Inspect route, bearing, local time and mission progress | Optional radar / instrument layer, replay, unit toggles |
| Hosts, classrooms, TVs | Share the journey at a glance | Hands-free presentation with no login or setup required |
| Low-bandwidth/assistive users | Obtain equivalent tracking information | Lightweight map and accessible route list as first-class modes |

## 2. Brand and visual direction

**Name:** SleighSignal. **Descriptor:** North Pole Mission Control.  
**Taglines:** “The world is waiting. Follow the magic.” / “Every mile. Every moment. Every bit of magic.”  
**Mark:** a navigation arrow/sleigh silhouette intersecting a polar orbit, one aurora beacon. Original artwork, no copied logos. Motion mark briefly resolves into a radar ping; static equivalent for reduced motion.

| Token | Value / intent |
| --- | --- |
| Polar Midnight | #07121F, page backdrop |
| Arctic Blue | #102638, surfaces |
| Aurora Mint | #70F5CE, confirmed active controls and completed trail |
| Starlight Gold | #E5B86B, route forecasts, discoveries |
| Sleigh Red | #E64E5B, selective festive accents; errors include text/icon |
| Glacier White | #EDF5FC, primary type |
| Muted | #A9BFCF, secondary type; test contrast |
| Fonts | Space Grotesk for display, Inter for UI, JetBrains Mono for telemetry (subset/self-host after verifying font licenses); system fallback |
| Layout | 4/8 px spacing, 12–20 px corners, strong focus ring, 44 px design target for touch, restrained glass |
| Motion | 150–250ms controls, 400–800ms panel changes; longer camera transitions interruptible, no blocking intro |
| Audio | Original/licensed ambient score, bells and optional synthesized dispatch tones, muted initially; all meaningful audio captioned |

Avoid excessive neon, unreadable small text, generic red-green gradients, intrusive modals, autoplay, confetti or fake operational alarms. Use text/icon/shape alongside colors. Contrast check all actual combinations; colors above are starting tokens, not verified combinations. Use original illustrations; for every third-party asset record source, author, license, version and modifications. Map boundaries are geographic reference, not political endorsement.

## 3. Information architecture

Hash navigation supports direct refresh and share under the GitHub Pages project base path. Each surface is available via a persistent nav; secondary experiences are lazy-loaded.

| Surface / hash | Purpose | Priority |
| --- | --- | --- |
| #/track (default) | Earth, current/next stop, search, progress, mode, arrival | P0 |
| #/radar | 2D tactical flight view; same canonical state | P1; lightweight map P0 |
| #/village | Interactive illustrated North Pole map, countdown, dispatch hub | P1 |
| #/passport | City stories and device-local collectible stamps | P1 |
| #/arcade | One polished mini-game, then expandable library | P1/P2 |
| #/replay | Historical flight and accelerated rehearsal; clearly labeled | P0 basic / P1 expanded |
| #/tv | Large-type auto-follow dashboard, optional full-screen | P1 |
| #/about | Simulation disclosure, credits, source code, privacy, controls | P0 |
| Settings drawer | Sound, units, motion, graphics quality, reset saved preferences | P0 |

Never require a village or game visit to track Santa. No auth, public chat, leaderboard, user uploads, real-time messaging, paywall, or personalized letters submitted to a server in v1. No analytics or tracking pixels by default.

## 4. Desktop, tablet, mobile and TV layout

### Desktop command center (>=1200px)

    +-------------------------------------------------------------+
    | MARK / SLEIGHSIGNAL  TRACK  RADAR  VILLAGE ...  UTC  SETTINGS |
    +----------------+---------------------------+----------------+
    | MISSION STATUS |     INTERACTIVE EARTH     | NEXT WAYPOINT  |
    | Santa-01       |  day/night · orbit · trail| local time/ETA |
    | last/current   |  labels · route markers   | YOUR CITY      |
    | next arrival   |  follow / layers / zoom   | city search    |
    | progress       |  2D/3D · fullscreen       | dispatch feed  |
    +----------------+---------------------------+----------------+
    | MISSION TIMELINE / LIVE SIMULATION OR REPLAY / MODE CONTROL   |
    +-------------------------------------------------------------+

Globe receives the most available space; rails collapse individually. Mission status and mode are always readable outside canvas; map information duplicated in text. Desktop panels are not independent scroll traps; allow normal document scroll for overflow. Header offers current UTC, device-local display, explicit phase badge, sound/settings. Search visible; selecting a city focuses an inspector, not a change of mission time.

### Mobile (<768px)

    +-----------------------+
    | mark   mode   settings|
    | Current city / ETA    |
    +-----------------------+
    |                       |
    |   3D OR LITE EARTH    |
    |              + - ◎    |
    |                       |
    +-----------------------+
    | Next arrival / search |
    | progress / dispatch   |
    | expandable details    |
    +-----------------------+
    | Track Village More... |
    +-----------------------+

Show current city and next stop before heavy assets load. Use safe-area-aware bottom navigation; secondary features in accessible “More”. Search and waypoint details use a dismissible bottom sheet with focus return. No hover-only interactions; pinch optional, zoom buttons required. A short viewport can scroll; avoid fixed height clipping. 768–1199px single collapsible side rail. At 320px width no horizontal page overflow. TV mode 1920x1080 and 4K large type, high contrast, large ETA, minimal controls, optional full-screen (exit via Escape), no unattended sound; prevent screen burn-in via subtle repositioning or user choice rather than overriding system sleep.

## 5. Interaction grammar and flows

- First visit: render accessible shell + mission status immediately; no splash gate. Load low-resolution map then optional 3D progressively. No forced camera tour or permission dialog.
- Track: drag/orbit or keyboard buttons, zoom, select waypoint, show completed/future distinction, press Follow Santa to lock; manual drag unlocks; reset view restores. Camera does not steal focus. Pause camera/effects without pausing canonical mission.
- Find my city: search normalized names/country/aliases in bundled catalog; show disambiguated candidates. Select city (not address), see local time, simulated window, last/next visit, and link to related story. For cities not on route, closest supported waypoint is labeled as a regional proxy, not a home-level estimate. No permission needed. Optional future coarse geolocation only with explicit opt-in, processed locally and discarded; not in v1.
- Rehearsal: explicit button and persistent REHEARSAL label; play/pause/scrub 1x/60x/600x as appropriate; time jumps recompute state, never accumulate gifts by tick; return to current season restores actual clock. Replay uses the same controls but past data and no future claims.
- Discovery: select a completed city, read reviewed short story, collect stamp locally; replay/rehearsal stamps labeled or separately stored. No pressure to collect everything, no streak penalties.
- Village: illustrated interactive map with keyboard-accessible landmark list. Enter/leave an exhibit without losing map state. Countdown/dispatch remain available. If imagery fails use simple cards.
- TV: opt in, optionally full-screen, show mode, current/next city and ETA, auto-follow on by default; allow exit and reduced-motion view.
- Errors: show map fallback, retry on optional assets, clear city-not-found state; absent storage does not block any essential operation. If season file unavailable and no validated cache, do not present made-up current position: show unavailable state and explicit demo.
- Navigation/back: preserve mode, selected city and user preferences; validate URL parameters. Share links encode only public city ID and non-personal replay time, never exact location or saved device data.

## 6. Feature specifications

| Feature | P0 foundation and later expansion |
| --- | --- |
| Global Tracking Center | P0: responsive Earth, route/trail, markers, current/next, selected city, ETA, progress; P1: atmosphere, subtle night lights, filters and higher-resolution optional art |
| Magic ETA | P0: deterministic window for supported city or clearly labeled regional proxy; after visit show “Visited” and local time; no precise household ETA |
| Aurora Radar | P1: bearing, range, compass, route history, fictional magic metrics, map-independent list and keyboard controls; not actual air-traffic radar |
| North Pole Radio | P0: event-driven text dispatch, 1–2 lines, no repeated announcements on every frame; P1: opt-in original audio/chimes and curated stories; no network radio or AI API |
| Flight Time Machine | P0: explicit current/rehearsal/replay with virtual clock; P1: date/season selector, chapters and replay highlights |
| Christmas Passport | P1: curated city pages, cultural traditions sourced and respectful, stamps for discovered completed waypoints, local persistence and reset; no ranking |
| North Pole Village | P1: illustrated scene with workshop, stables, gift logistics, observatory and launchpad. Each landmark adds an activity or story; seasonal events use the same clock |
| Elf Arcade | P1: Gift Sort or Snowflake Lab, keyboard/touch, pause, no timers required for accessibility; P2: Reindeer Dash and more; local high score optional |
| SleighCam | P2: short authored/procedural 3D camera sequences from route geometry; cinematic simulation badge; no live video or unlicensed footage; never load by default |
| Christmas Chronicle | P1/P2: locally generated shareable card (no names/location beyond chosen public city), text alternative, print/download; social sharing opt-in |
| Mission Control TV | P1: auto-follow, large-type and simplified dashboard; no automatic sound |

Core telemetry: last completed waypoint, active leg or current stop, upcoming waypoint, flight phase, simulated delivered gifts, planned total, route progress, elapsed/remaining, local arrival range, bearing/distance/speed only when meaningful. Show units, mark all as simulated, cap at plan totals, never invent operational hazards as factual weather. Exact numeric precision is limited; rounding is presentation only.

## 7. Seasonal storytelling and copy

| Phase | Entry condition (UTC from season manifest) | Default experience |
| --- | --- | --- |
| Offseason | Outside preparation and current mission; prior archive available | Explore archive, village if shipped, next season countdown if published |
| Preparation | December 1 or manifest prepAt | Countdown, “North Pole preparing”, workshop dispatch |
| Launch sequence | 30 minutes before launchAt | Preflight checks and optional ceremony |
| Active | launchAt <= now < returnAt | Follow Santa, current/next, dispatch, route progress |
| Mission complete | returnAt through archiveAt | Full trail, celebration, recap, replay |
| Archive | after archiveAt until next preparation | Prior mission labeled archived; offer explicit rehearsal |

Do not silently turn a rehearsal into a live mission. Default screen uses wall-clock mode; if manifest for a future year is not published, show prior archive and “next mission date to be announced” rather than reuse stale route dates. If application opens mid-flight, compute actual state instantly. Sample copy: “Santa is on the move”; “Next stop: Reykjavík”; “Estimated arrival window”; “You are watching a simulated Christmas journey”; “Rehearsal — explore the flight at your own pace”. Avoid behavior scoring, “naughty list” surveillance or suggesting that arrival is conditional on a child's actions.

## 8. Inclusive design and validation

Target WCAG 2.2 AA; test keyboard tab order, skip link, clear visible focus, dialogs/escape, labeled buttons, accessible canvas alternative, route table, 200% text zoom/reflow, contrast, touch targets, screen reader, reduced motion and no-flashing visual effects. Use polite live region for significant waypoint changes only, opt-out for auto announcements. Prefer native controls, labeled status and text alternatives. Avoid making autoplay motion essential. Respect OS reduced motion; allow lower quality and motion toggle independently. Mobile test iOS Safari and Android Chrome on real devices when available. Start English with locale-aware date/time/number formatting; externalize strings and support long labels/RTL layouts in later localization. No claims of certification before tests.

Privacy: no accounts or tracking SDKs; all city selection, stamps, settings local; reset/export where relevant. No names, addresses, GPS data, microphone/camera or contact info collected. GitHub Pages host itself may process technical access data; link host privacy policy. Explain what is stored and how to clear it. Content is family-safe, culturally respectful, sourced and reviewed. No third-party embeds, copyrighted Christmas recordings without license, or copied brands.

## 9. Acceptance for product approval

- [ ] Approve name/direction, no implied affiliation; check brand collision before public launch.
- [ ] Approve 2026 launch-core scope and optional later experience roadmap.
- [ ] Approve proposed visual language and information hierarchy; review design mockups before implementation of art-heavy screens.
- [ ] Approve simulation disclaimer, city ETA semantics, privacy model and accessible fallback.
- [ ] Approve architecture, capacity assumptions and release gates in companion docs.
- [ ] Preserve existing license and README until a foundation PR intentionally updates the README.
- [ ] No implementation, deployment, production config or assets added by this planning PR.

References: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/).
