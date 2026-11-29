# SleighSignal

### Santa, a village, stamps, and Gift Sort.

A desktop Christmas experience with a globe, an illustrated village, a stamp collection, and an untimed matching game. One navigation bar leads directly to each activity. Story details, credits, and preferences open on demand.

**GitHub Pages address:** [dovvnloading.github.io/North-Pole-GPS](https://dovvnloading.github.io/North-Pole-GPS/)

The site is published by the **Publish SleighSignal** workflow after its checks pass on `main`. The repository remains named **North-Pole-GPS**; SleighSignal is the experience’s name.

## Explore

| Experience             | What it does                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Follow Santa**       | A painted toy globe, Santa sleigh sticker, simple camera controls and a postcard from the current stop.                       |
| **Find your city**     | Search 191 supported destinations and inspect a fictional arrival window in the city’s own time zone. No location permission. |
| **Practice trip**      | Explore the whole mission with pause, playback speeds and a scrubber; return to the current date at any time.                 |
| **North Pole Village** | An original illustrated village with interactive workshop, stables, observatory and dispatch locations.                       |
| **Christmas Passport** | Explore city cards and collect stamps after the mission visits them. Current-mission and rehearsal collections stay separate. |
| **Elf Arcade**         | Gift Sort: twelve parcels, three destinations, keyboard or touch, with no time pressure.                                      |
| **Lightweight map**    | A fully local SVG map when 3D is unavailable or a simpler view is preferred.                                                  |

Tracking, gifts, dispatches and arrival windows are **fictional simulation**, derived from a published schedule and the device clock. There is no real GPS feed, actual delivery record, live camera, household estimate or affiliation with another tracker. Rehearsal is explicitly labeled.

## Run locally

Use **Node.js 24.22.3** and npm. Dependencies are resolved in `package-lock.json`.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The application needs no environment variables, secret keys, database, paid map SDK or runtime API.

### Verify and build

```sh
npm run typecheck
npm test
npm run build
npm run check:budgets
npm run preview
```

The budget report gives each asset’s raw size and gzip estimate, distinguishes already-compressed fonts/images, and fails if the published distribution exceeds **5,000,000 bytes**. Its totals are build measurements, not a guarantee about browser transfer or frame rate. The Pages workflow includes the license and third-party notices in that distribution.

## GitHub Pages

1. In repository **Settings → Pages → Build and deployment**, choose **GitHub Actions**.
2. Merge verified changes into `main`. The publish workflow installs locked dependencies, checks types, runs the simulation tests, builds and checks the asset budget.
3. The deploy job uploads the verified artifact to the `github-pages` environment. Its output is the authoritative published URL.

The production base path is `/North-Pole-GPS/`; navigation uses hashes so a shared URL or refresh works without server rewrites. Local builds use a relative base. If the repository name or hosting path changes, update `vite.config.ts` and verify all assets under the new path.

Pull requests run verification with read-only repository permissions and do not publish. Production publication is restricted to `main`; the Pages-write and OIDC permissions exist only in the deploy job. Official Actions are pinned to reviewed commit SHAs. There is no personal access token, Pages-enablement workaround, or credential in the browser.

## Mission calendar

| Event     | Published UTC time        |
| --------- | ------------------------- |
| Preflight | December 24, 2026 · 03:30 |
| Departure | December 24, 2026 · 04:00 |
| Return    | December 25, 2026 · 15:00 |
| Archive   | January 1, 2027 · 00:00   |

This is an authored 35-hour journey. The pure mission engine calculates a snapshot for any timestamp; it does not accumulate deliveries on timer ticks. Reloading, pausing a rehearsal, scrubbing backward, or opening another time zone cannot change the published route. The test suite checks every destination’s local Christmas-night arrival, including quarter-hour offsets and the date line.

City coordinates are approximate, gift totals are illustrative, and local-date formatting uses the mission’s published offsets during the flight window. Read the [data notes](src/core/DATA-NOTES.md) before updating a season. A new year needs a reviewed route and timezone data, not a find-and-replace.

## Controls and comfort

- Drag the globe to explore; use its zoom controls or scroll. Arrow keys rotate the focused globe, and `+`/`−` zoom it.
- **Find Santa** returns the camera to the flight. Manual exploration releases the follow lock.
- Select a destination through **Find a city** or a map marker. Route visibility, reset and big-screen view live in **More map options**. Detailed stops are under **All stops**.
- Sound starts off. Optional bell tones are synthesized locally and can be turned off at any time.
- The interface respects reduced motion, offers the lightweight map, and keeps mission information in ordinary text outside the canvas.
- Gift Sort accepts `1`, `2` and `3` while the game has focus. Wrong guesses keep the gift for a retry; first matches earn 100 points and corrected matches earn 50. Pause whenever you like.
- Stamps offers a **Practice visit** for destinations Santa has not reached. It opens that destination’s practice collection and then enables **Collect stamp**. Current and practice collections stay separate.

Accessibility is a design goal, not a certification claim. The project still needs continued testing across real devices and assistive technologies as it evolves.

## Privacy

SleighSignal has no account, analytics SDK, ad network, public chat or server-side visitor profile. Preferences, passport stamps and the game’s best score are stored only in the current browser, with in-memory operation when storage is unavailable. No precise location, name, address, microphone or camera is requested. GitHub Pages, as the hosting provider, processes ordinary technical requests under its own policies.

## Architecture and contributing

The application uses React, TypeScript and Vite; Three.js renders the Earth, and D3/TopoJSON provide bundled geographic geometry. One deterministic mission engine feeds every experience. Seven original generated paper-collage illustrations, twelve custom SVG paper icons, and precise local geographic drawings form one visual system. All illustration prompts and production metadata are recorded in [the art notes](docs/PAPER-ART.md). Fonts and essential resources are self-hosted.

- [Desktop declutter review and verification](docs/UI-DECLUTTER.md)
- [Earlier paper world makeover](docs/PAPER_WORLD_MAKEOVER.md)
- [Original illustration collection](docs/PAPER-ART.md)
- [Warm storybook design direction](docs/DESIGN-RESET.md)
- [Implementation and verification guide](docs/IMPLEMENTATION.md)
- [Product and experience blueprint](docs/PRODUCT-BLUEPRINT.md)
- [Proposed architecture](docs/ARCHITECTURE.md)
- [Longer-term delivery plan](docs/DELIVERY-PLAN.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

The original blueprint is the roadmap; the implementation guide distinguishes shipped functionality from later ideas. Keep contributions focused, include checks for changed mission logic, and document asset sources. High-impact UI changes should include desktop verification. The current design prioritizes desktop. Preserve the simulation labels and the usable fallback map.

## License

This project retains the repository’s [GNU Affero General Public License, version 3](LICENSE). Third-party code, fonts and data retain their own licenses, reproduced in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Natural Earth supplies public-domain geographic boundaries; all terrain treatments, sleigh graphics and village illustrations are original application artwork.
