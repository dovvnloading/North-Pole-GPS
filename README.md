# Santa Tracker

[Open the tracker](https://dovvnloading.github.io/North-Pole-GPS/).

One desktop-first interactive globe shows Santa's fictional Christmas flight. Before launch, the tracker displays a countdown and offers a clearly labeled accelerated preview. Find a city to see its scheduled local arrival time; Find Santa recenters the globe. The map automatically falls back to 2D when WebGL is unavailable.

The 2026 schedule runs from December 24 at 04:00 UTC to December 25 at 15:00 UTC. The position is calculated locally from a deterministic fictional itinerary, not a GPS feed. No accounts, analytics, location permission or external tracking services.

## Development

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run check:budgets
```

GitHub Actions verifies pull requests and builds/deploys the static site on pushes to main. Mission data provenance: [DATA-NOTES](src/core/DATA-NOTES.md).

The app uses React, TypeScript, Vite, Three.js and bundled Natural Earth geography. Licensed under [AGPL-3.0](LICENSE); [third-party notices](THIRD_PARTY_NOTICES.md).
