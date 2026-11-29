# SleighSignal — Delivery roadmap, issue backlog and release gates

**Draft:** 2026-11-29. **Goal:** product approval before application development. Scope is deliberately staged. Current repo contains placeholder README and AGPL-3.0 license only. This PR changes documentation, not runtime, CI, settings or license.

## 1. Release strategy

P0 = essential launch core; P1 = enrichment after core passes; P2 = ambitious later season expansion. Aim for a credible first public season by Christmas 2026 if approval, capacity, performance and accessibility permit. Do not compromise functionality for deadline. Proposed dates are planning milestones, not commitments. If late, publish a well-labeled rehearsal/demo or postpone full mission rather than ship broken tracking.

| Milestone | Suggested window (2026) | Exit evidence |
| --- | --- | --- |
| M0 Blueprint | Nov 29–Dec 1 | Approve brand, scope, constraints, schema, release gates |
| M1 Foundation | Dec 1–4 | Static shell on Pages, CI, hash routes, tokens, error states, source links |
| M2 Flight engine | Dec 4–9 | Manifest + route validator, golden tests for boundaries/ETA/counters, replay controls |
| M3 Tracker & UX | Dec 9–15 | 3D/Lite views, city search, telemetry, dispatch, mobile and keyboard tests |
| M4 Polish & readiness | Dec 15–21 | Art/license audit, smoke, performance/AX, route review, feature freeze |
| M5 Seasonal launch | Dec 22–25 | Approved tested release, rehearsal, known-good rollback, mission and archive |
| M6 Enrichment | After P0 gates | Village, passport, TV, radar, arcade, PWA; then SleighCam/Chronicle |

Dates assume focused execution; team capacity unknown. Cut P1 rather than rush P0. M1 can publish a labeled preview with no actual active tracking. P1 enhancements may be pulled forward only after mandatory tests and performance budgets pass. P2 features need separate design/architecture decisions.

## 2. Proposed GitHub backlog (not issues yet)

Each item can become an issue with linked PR, test evidence, and dependencies. IDs below are planning labels, not actual GitHub issue numbers. Use small PRs; owner decides when to create issues.

| ID | Priority | Work | Dependencies | Acceptance |
| --- | --- | --- | --- | --- |
| S01 | P0 | Repo foundation, React/TS/Vite, README, ADRs | M0 | reproducible clean install/build; AGPL preserved; base path verified |
| S02 | P0 | CI and Pages deployment | S01 | PR checks; trusted main deploy; deployment smoke; rollback documented |
| S03 | P0 | Design tokens, responsive shell, routing, settings | S01 | 320px to TV layouts; skip link/focus; no mandatory splash |
| S04 | P0 | City schema, sources, route generator & manifest | S01 | versioned reproducible route; local-night validation; provenance; no invalid refs |
| S05 | P0 | Mission clock, phases, deterministic engine | S04 | golden UTC fixtures; route/position/counter/ETA invariants; mode isolation |
| S06 | P0 | Search and ETA inspector | S03,S04,S05 | disambiguation, regional proxy, visited/future state, timezone dates; no permission |
| S07 | P0 | Lite 2D map and accessible stop list | S03,S04,S05 | no WebGL dependency; select/follow/zoom equivalent; antimeridian handling |
| S08 | P0 | Globe spike then 3D renderer | S07 | lazy load, follow/unlock, context loss fallback, budgets, device evidence |
| S09 | P0 | Flight timeline and replay/rehearsal | S05,S07 | explicit labels, speed/pause/scrub/reset, no contamination of current clock |
| S10 | P0 | Dispatch feed and mission shell polish | S03,S05 | event-driven, no spam, simulated labels and accessible updates |
| S11 | P0 | Release QA, docs and legal/privacy | S02,S03–S10 | all gates below; provenance, smoke, rollback, real device checks |
| S12 | P1 | Tactical Aurora Radar | S05,S07 | optional overlay, labeled bearing/range, equivalent controls |
| S13 | P1 | Christmas Passport & city stories | S04,S05 | sourced content, local stamps/reset, mode-separated |
| S14 | P1 | North Pole Village | S03,S10 | accessible landmark navigation, seasonal content, lazy assets |
| S15 | P1 | Mission Control TV | S07,S08 | large type, no auto audio, opt-in fullscreen, Lite mode |
| S16 | P1 | Elf Arcade: one original game | S03 | keyboard/touch, pause, local reward, isolated lazy bundle |
| S17 | P1 | PWA / offline/update | S02,S11 | first-online install, cached offline, new revision update, rollback tests |
| S18 | P2 | SleighCam | S08 | optional original cinematic simulation, no video dependency |
| S19 | P2 | Chronicle, more arcade/content/i18n | S13,S16 | share/download locally, accessible, translation layout validation |
| S20 | P2 | Advanced 3D and geographic expansion | S08,S11 | measured performance, reviewed data, no hosting breach |

## 3. Quality strategy

### Unit and data checks

- Fake clock at preflight minus/at/plus 1ms, launch minus/at/plus, arrivals/departures, return, archive, next year missing, leap years/time zone formatting, browser sleep/resume and clock changes.
- Golden snapshots across same epoch from different local timezones, repeated reload, refresh at random point, arbitrary seek, parallel independent clients; no accumulated drift from tick count.
- Route data validation rejects duplicate IDs, invalid zone, invalid longitude, out-of-order visits, missing refs, nonpositive travel, invalid delivery sums, oversized data, unsupported schema. Verify UTC+14, UTC−11, +05:30, +05:45, +12:45 and date-line segments; test coincident/antipodal/poles. No NaN.
- Counter starts zero, forward monotonic, never exceeds sum, exact final; dwell boundaries/zero durations, transit, replay backward; ETA status and rounding; nearest-waypoint proxy threshold and unsupported cities.
- Invalid/stale URLs, no route data, failed asset fetch, blocked localStorage, malformed saved state, no GPU, context loss, cached offline. No crash or fake current data.

### Browser integration and manual matrix

- Playwright Chromium, Firefox and WebKit: load project base path, refresh each hash route, navigate with back, city search, follow and unlock, 2D/3D setting, timeline pause/seek, return to current, keyboard and focus, responsive bottom sheet, local preference reset. Smoke no unexpected cross-origin network, no secrets, no console errors.
- Viewports: 320/375/390px phones, 768 tablet, 1280/1440 desktop, 1920 TV; 200% zoom; long city names. Current/next visible without scroll on common sizes if feasible, scroll available on short screens.
- Real iOS Safari, Android Chrome, desktop Safari/Chrome/Firefox/Edge where available; at least one low/midrange device. Browser automation alone is not proof of device GPU/touch performance.
- axe scans plus manual screen-reader test (VoiceOver/NVDA or equivalent), keyboard-only, visible focus, contrast, reduced motion, sound off, no flashing, status text without map. WCAG 2.2 AA target, not certification.
- Performance lab with throttled mobile network/CPU, cold and warm cache, 3D fps/long tasks, transferred bytes and dist size. Enforce initial budget in CI; fail/defer high-quality features if over. No uncontrolled production traffic tests.
- Narrative content review for family safety, cultural accuracy, geography, original assets, attribution, license compatibility and explicit simulation copy. City sample story includes source references; no personal data. Check network panel has only same-origin essential requests.
- For PWA: offline first-ever explicit error, after-cache Lite, data revision update, cache corruption and rollback, scoped cache clearing. PWA failure never blocks ordinary browser.
- CI screenshots at desktop/mobile for design review, compare stable scenes at fixed rehearsal timestamp; no brittle per-frame snapshots. Record evidence and known limitations in release notes.

## 4. Release gates (must pass before declaring launch-ready)

- [ ] Owner approves plan and brand; trademark/domain risk checked or working name retained as provisional.
- [ ] CI lint/type/data/unit/e2e/build passes; no critical/high exploitable unresolved dependency findings (review exceptions).
- [ ] Pages configuration and expected project URL verified, hash refresh and asset paths tested; trusted main only deploys.
- [ ] Validated released season manifest and revision, current/rehearsal/replay modes correct; local arrival windows checked, origin/return and date line handled.
- [ ] Current/next/ETA understandable without map or audio; Lite fallback, GPU context loss, failed data and storage disabled gracefully handled.
- [ ] Device and accessibility matrix reviewed, high-impact issues fixed; manual real device testing limitations recorded.
- [ ] Measured performance and transfer budgets met or explicitly re-scoped with owner approval; no blanket concurrency claims.
- [ ] All shipped art/data/fonts/audio have documented provenance/license; AGPL and source link preserved; no misleading affiliations.
- [ ] No analytics, accounts, precision location, secrets, personal data entry, external runtime service dependencies or fake live feeds.
- [ ] Rehearse full virtual flight with UI, capture fixed-clock screenshots, run edge cases; tag known-good commit; verify rollback and archive behavior.
- [ ] Freeze optional features before launch; owner confirms deployment, known gaps and scope.

## 5. GitHub collaboration model

Default branch main remains integration/production after foundation. This plan lives on a dedicated docs branch and draft PR. Review the three docs; resolve scope decisions in PR comments and record accepted changes in versioned docs/ADRs. Only after approval begin S01 in separate branch/PR; no code in planning PR. Plan PR not auto-merged. Use GitHub Issues for bite-size tasks, linked PRs, optional Project board (Backlog / Ready / In progress / Review / Done); not created as part of this request. PR template: what/why, scope, screenshots for UI, checks and manual test evidence, performance budget delta, data/asset licenses, rollback or migrations, explicit limits. Suggested branch naming feature/s01-foundation, feature/s05-engine, etc. Require CI before merge where repo policy permits; consider branch/environment protection with owner approval. Avoid unrelated edits; preserve license. Release via GitHub tags and notes. Codespaces optional for browser-based development; Actions performs builds and tests; no dependency on third-party hosting.

### Definition of done for implementation PRs

Acceptance criteria passed or documented as deferred; tests cover risky behavior; accessible states incl. loading/error/empty; performance cost measured; docs and notices updated; no unrelated changes; successful CI; owner review when requested. Never claim a deployed app or validated quality without evidence. “Ready for review” only when owner-approved scope is met.

## 6. Risks and mitigations

| Risk | Impact | Mitigation / trigger |
| --- | --- | --- |
| Pages soft bandwidth cap/rate limiting | Holiday outage | <=300 KB essential, <=1 MB default, lazy assets and caching; track available Pages usage and revisit hosting only with owner approval |
| Large GPU assets / battery / mobile Safari | Jank or crash | Lite-first, adaptive quality, context-loss fallback, actual mobile profiling; 3D spike before committing |
| Christmas date-line/clock bugs | Wrong arrival/counters | absolute UTC schedule, IANA local checks, golden fixtures, device-clock disclosure, explicit replay |
| 2026 schedule compression | Unfinished experience | release gates > dates; P0 first, freeze P1/P2, demo/rehearsal if not ready |
| Trademark/asset infringement | Takedown or brand confusion | provisional name, original art, asset license ledger, no implied affiliation |
| Child privacy and unsafe sharing | Trust loss | no accounts, precise location, third-party trackers, public chat, personal data entry, no dark patterns |
| Cache/version mismatch | Stale data | immutable revisions, validated manifest fallback, no forced update, documented rollback |
| Missing dataset / uncertain coverage | Misleading estimates | reviewed supported stops, label regional proxy, unavailable state |
| Ambitious content scope | Disconnected or low-quality extras | shared clock/identity, one polished exhibit/game at a time; P2 separated |

## 7. Decisions requested in planning PR

- [ ] SleighSignal as working brand and cinematic North Pole mission control direction.
- [ ] GitHub + Pages only, free open-source experience, no backend/API keys/accounts; preserve AGPL-3.0.
- [ ] Core first: accessible Lite + 3D if performance gates pass, deterministic tracking, ETA/search/dispatch/replay; later village/passport/radar/TV/arcade/PWA, then SleighCam.
- [ ] Proposed 2026 season target and UTC window, subject to actual route review; do not treat schedule as committed.
- [ ] No actual location/live feed or personal data; clearly simulated, device-clock derived.
- [ ] Accept budget tradeoffs and approve performance/quality gates; owner controls any hosting constraint change.
- [ ] Approve implementation kickoff S01 separately after plan review.

**Next PR:** foundation only (S01, optionally S02/S03 split). Deliver shell with truthful PREVIEW/REHEARSAL state, base-path deployment and test framework; no fake production telemetry. Follow with engine and route validation, then tracker rendering.
