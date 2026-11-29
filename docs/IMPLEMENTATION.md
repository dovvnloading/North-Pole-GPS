# SleighSignal — implementation guide

**Season:** 2026 · **Route revision:** 2026.1 · **Repository:** North-Pole-GPS

This document describes the implementation introduced after the planning blueprint. The blueprint remains useful as a roadmap; it does not imply that every future feature has shipped.

## 1. Implemented system

| Layer          | Files                                                    | Responsibility                                                                                                      |
| -------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| App shell      | `src/App.tsx`, `src/styles/`                             | Navigation, responsive layout, preferences, dialogs and the visual system.                                          |
| Mission data   | `src/core/catalog.ts`                                    | 191 approximate city centres, IANA zones, frozen 2026 offsets, original fictional dispatch text.                    |
| Mission engine | `src/core/mission.ts`                                    | UTC schedule, phases, deterministic spherical position, delivery counts, city status, search and recent dispatches. |
| Clock adapter  | `src/components/useMission.ts`                           | Current device time and independent rehearsal cursor, play/pause, speed and seeking.                                |
| Tracker        | `src/components/Tracker.tsx`                             | Mission status, countdown, timeline, route controls and search entry points.                                        |
| 3D rendering   | `src/renderers/earth-scene.ts`                           | Persistent WebGL2 toy globe, camera controls, painted land, city points, optional route and sleigh.                 |
| Map fallback   | `src/renderers/LiteMap.tsx`                              | Local SVG geographic projection, route, city selection, keyboard/drag controls and radar treatment.                 |
| Artwork        | `src/renderers/textures.ts`, `src/features/`             | Original code-generated terrain styling, sleigh, village, city cards and game illustrations.                        |
| Experiences    | `src/features/Village.tsx`, `Passport.tsx`, `Arcade.tsx` | Interactive village, collectible city stamps and a complete Gift Sort game.                                         |
| Audio          | `src/components/useAmbient.ts`                           | Opt-in local Web Audio synthesis; no recording downloaded.                                                          |
| Verification   | `tests/mission.test.ts`, `.github/workflows/ci.yml`      | Type checks, deterministic simulation/data tests, production build and distribution budget.                         |
| Publication    | `.github/workflows/pages.yml`                            | Trusted-main build and GitHub Pages deployment.                                                                     |

The map data, city data, fonts, JavaScript and artwork are served with the static application. Essential interactions do not call an external API. Every experience consumes the same clock and mission logic; no map component owns the canonical mission state.

## 2. Timing and mission semantics

The seasonal schedule starts at `2026-12-24T04:00:00Z` and ends at `2026-12-25T15:00:00Z`. Each city has a two-minute delivery dwell. Transit and dwell calculations use absolute UTC milliseconds and half-open time intervals, so exact arrivals and departures have defined behavior. Gift weights are authored from stable city IDs, are not demographics, and are credited only during delivery dwell. Totals are bounded and become exact at mission completion.

`deriveMission(epochMs)` is pure. It calculates a point on the applicable great-circle segment, current/previous/next destination, cumulative deliveries, visited count, progress and optional instruments. A binary search finds the current stop; prefix totals avoid walking the full schedule for every snapshot. The implementation handles coincident points, poles and antipodal ambiguity, and the map splits date-line crossings through geographic projection.

Current mode uses the device clock. Rehearsal has a separate virtual cursor anchored to `performance.now()`, plus explicit speed and play/pause controls. Scrubbing recomputes state from a timestamp rather than trying to reverse accumulated counters. A device clock can be wrong; the application does not claim authoritative network time.

The route is deterministically generated from the versioned, bundled catalog at module initialization. This first release does **not** fetch a separate season manifest or a route service. `SEASON_REVISION` and the source commit identify the schedule. Review and version the catalog for every new season; preserve archives deliberately instead of silently reusing old dates.

See [data provenance and limits](../src/core/DATA-NOTES.md) for the frozen-offset policy and primary timezone references. An arrival window is a story schedule for a supported city, not a household delivery promise. Unsupported locations receive no invented estimate.

## 3. Globe and low-power behavior

The Earth is a Three.js sphere whose surface is generated locally from Natural Earth’s 1:110m land geometry. The ocean/land texture, paper-cut treatment and Santa sleigh sticker are original illustrative artwork. Fixed soft studio lighting makes the globe look like a painted toy. No day/night display, satellite imagery, proprietary map tiles or live flight data is implied.

The scene is created once per mounted renderer. Changing mission time updates references and small geometry; it does not recreate the WebGL context. The camera responds to manual orbit, selected cities and Follow Santa. Manual exploration releases tracking. The rendering path caps device pixel ratio at 1.5, targets at most 30 frames per second in small viewports, skips hidden-tab drawing, and disposes geometry, materials and textures on unmount.

WebGL2 creation failure or context loss switches to the local SVG map. Both views have ordinary textual mission details outside the canvas. Reduced motion removes camera easing and decorative movement. Camera behavior, GPU compatibility and actual battery use still require device-level evaluation; a frame cap is not a performance guarantee.

## 4. Local persistence and privacy

Settings use namespaced browser storage with validation and a safe in-memory fallback. Passport collections are separated by season and viewing mode, preventing a rehearsal from being presented as a current-mission achievement. The game persists only its best score. The app does not collect names, addresses, GPS coordinates, accounts or public messages.

The core experience operates without browser storage. Storage failure may prevent progress from surviving a reload, which is surfaced where relevant. No third-party tracking or remote font request is required. The hosting provider still handles normal requests for static files.

## 5. Build and verification

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run check:budgets
```

Node **24.22.3** is pinned in the workflows and verified against the upstream Node release tag. `package-lock.json` resolves dependencies. The test suite exercises the mission’s schedule/data invariants, local-night windows, phase boundaries, deterministic seeking, cumulative gift totals, date-line geometry and time/search helpers. It does not substitute for browser, assistive-technology or real-device testing.

`scripts/check-budgets.mjs` reads the built files and reports actual raw bytes and reproducible gzip estimates. It includes binary fonts/images at their existing compressed size, reports HTML-linked resources separately, and enforces a **5,000,000-byte raw distribution ceiling**. All lazy chunks are included in the overall report. The HTML-linked subtotal is not an exhaustive browser waterfall: dynamic imports, font selection, caching and host compression affect actual transfers. Record measurements from a production build when changing large assets.

The original 300 KB essential/1 MB default-experience targets remain optimization goals. Do not present them as achieved without a browser transfer measurement. This release’s enforced bound is the 5 MB published distribution. GitHub Pages’ hosting limits remain independent of this project budget.

### Browser release checklist

- [ ] Verify production project-path URLs, shared hash routes and hard refresh.
- [ ] Check the current-date countdown, rehearsal start, pause/resume, speed, seeking and return to current mode.
- [ ] Exercise city search, selection, arrival status, route visibility, 3D/2D and follow/unlock.
- [ ] Verify village dialogs, passport collection/reset and a complete Gift Sort round.
- [ ] Check 320/390px mobile, tablet and desktop layout without horizontal overflow.
- [ ] Check keyboard navigation, visible focus, dialog dismissal/focus return, reduced motion and sound-off startup.
- [ ] Verify no essential third-party requests and no uncaught browser errors.
- [ ] Test WebGL failure/context loss and blocked local storage where the environment permits.
- [ ] Evaluate at least one real iOS and Android device before claiming broad device compatibility.

These are release checks, not statements that all devices or assistive technologies have already been verified. Record observed evidence in the implementation PR and release notes.

### Historical review of the first visual release — November 29, 2026

The initial implementation was verified on the published GitHub Pages site in a connected desktop Chrome browser. Responsive checks used 390 × 844 and 320 × 740 CSS-pixel viewports; these are browser layout checks, not physical-phone testing.

| Scenario         | Observed result                                                                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production boot  | Project-path assets loaded, the 3D Earth rendered, and the current-date countdown appeared.                                                                                                                   |
| Flight rehearsal | Start, pause, city-arrival jump, end-of-timeline seeking, restart at takeoff and return to current time worked.                                                                                               |
| Geographic views | 3D Earth, 2D map, radar, city selection and Follow Santa responded. Television view exited with Escape.                                                                                                       |
| City search      | New York resolved to its city detail and local estimated arrival. Flight-plan filtering found Tokyo and started its rehearsal.                                                                                |
| Passport         | A visited Sydney stamp was collected in rehearsal, the collection filter showed it, and Escape restored focus to the originating city card. Returning to current time showed the separate current collection. |
| Village          | Landmark selection updated the field notes; Polar Post exposed greeting and postcard-download controls and handled the download action.                                                                       |
| Gift Sort        | A full twelve-parcel round completed with 1,200 points, a twelve-delivery streak and a persisted personal best. Keyboard delivery, pause, resume and game-focus restoration were exercised.                   |
| Preferences      | Distance selection, reduced-motion state, silent startup and preference reset were inspected.                                                                                                                 |
| Runtime          | No warnings or errors were reported by the browser console during this walkthrough.                                                                                                                           |

The phone-width review found two presentation issues: the Santa illustration could overlap its card copy, and a 320px body minimum caused a 15px overflow when desktop scrollbars reduced the content viewport. The follow-up polish keeps the illustration in document flow, removes that minimum and compacts the smallest header. It also explicitly focuses the search input after the native dialog opens.

The deployed recheck confirmed that both search dialogs focus their inputs, the 390px Santa card has separate artwork and readable copy, and the 320px page fits its 305px content width without horizontal overflow. The Polar Post select fits its 197px available width. An 820px tablet viewport also fit without page overflow, the 600× speed option selected correctly, and the share action reported a copied journey link. A fresh compact-header load exposed a missing accessible name on the share icon when its text was hidden; the button now has an explicit label independent of that visual text.

Real iOS/Android GPU behavior, assistive-technology testing, forced WebGL loss, denied-storage injection, measured transfer waterfalls and field performance remain separate validation work. No Lighthouse score, accessibility certification or frame-rate guarantee is implied by this review.

## 6. CI and Pages publication

The PR workflow has `contents: read` and uses no deployment credentials. It installs locked dependencies, checks types, runs tests, builds and checks the distribution budget. It does not use `pull_request_target`, publish PR artifacts publicly, or run a privileged checkout of contributor code.

The publish workflow accepts pushes to `main` and manual dispatches whose ref is `main`. Its build job has read-only repository access. Only the deployment job receives `pages: write` and `id-token: write`, and it uses the `github-pages` environment. Deployment concurrency is serialized. Checkout does not persist credentials. LICENSE and THIRD_PARTY_NOTICES are included in the deployed artifact.

The owner configures **Settings → Pages → GitHub Actions** once. `configure-pages` is deliberately called with `enablement: false`; it does not try to manufacture repository-administration privileges or require a personal token. No secret belongs in the Vite bundle.

Official Action references were resolved from their upstream release tags on November 29, 2026:

| Action                        | Version | Commit                                     |
| ----------------------------- | ------- | ------------------------------------------ |
| actions/checkout              | 7.0.1   | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| actions/setup-node            | 7.1.0   | `949feb2413d6458794dcd2491c4babbbce0c15c1` |
| actions/configure-pages       | 6.0.0   | `45bfe0192ca1faeb007ade9deae92b16b8254a0d` |
| actions/upload-pages-artifact | 5.0.0   | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| actions/deploy-pages          | 5.0.1   | `368f82528645a54fb793d4d04e342629a3f51346` |

Review Action updates before changing these pins. Production uses the Pages project path `/North-Pole-GPS/`. Hash navigation removes the need for server-side application rewrites. No custom domain is assumed.

For rollback, revert the faulty source change with a reviewed commit on `main` and let the same workflow rebuild and republish. Verify both the application and its route revision after rollback. Do not force-push production history or move a branch under a running deployment.

## 7. Paper-world design makeover

The current makeover gives all four experiences a shared Christmas field-journal identity: seven original generated paper illustrations, twelve custom paper icons, a new masthead and welcome, a paper atlas, an illustrated village guide, geographic postcard collection, and a crafted workshop game. [The makeover notes](PAPER_WORLD_MAKEOVER.md) describe shipped changes, production measurements, and verification limits; [the art notes](PAPER-ART.md) record each complete prompt and asset source.

The deterministic mission engine and separate current/rehearsal collections remain. Shared-route cleanup, forgiving city search, synchronized zoom, deferred globe mounting, offscreen rendering suspension, and richer local postcard downloads are included. The historical browser review above describes an earlier release. Browser QA for this branch is explicitly pending because the workspace preview relay was unavailable.

## 8. Scope beyond this release

The longer-term blueprint includes installable/offline behavior, a versioned external season index, expanded translations, generated chronicles, deeper mini-games and cinematic SleighCam scenes. Those should be developed in focused follow-up PRs. This implementation does not add a service worker, networked multiplayer, public leaderboard, real-time backend, visitor tracking or actual live camera.

The project keeps the original AGPL license. Full notices for the bundled runtime components, font copyrights and geographic data are in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md). Keep new art and audio original or document their sources and licenses before shipping.

## Primary references

- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub Pages source configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Vite static deployment](https://vite.dev/guide/static-deploy)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer)
- [Natural Earth data terms](https://www.naturalearthdata.com/about/terms-of-use/)
- [world-atlas data descriptions](https://github.com/topojson/world-atlas)
- [Node 24.22.3 source tag](https://github.com/nodejs/node/releases/tag/v24.22.3)
