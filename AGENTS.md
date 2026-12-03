# Project Atlas · Agent entry for maintainers

This repository owns the public homepage at https://hilt21.github.io/. Do not migrate private projects, personal metadata, drafts, internal employer material, private Site URLs, or credentials into this public repository.

Start with [architecture and parallel work](docs/ARCHITECTURE.md). For deployed behavior, read [maintenance](docs/MAINTENANCE.md). For the visitor-facing Agent index, read [llms.txt](llms.txt) and [activity-map.json](activity-map.json).

- **Content/curation:** edit `data/sites.json`. Verify new public GitHub repositories or public website metadata independently. Existing restricted destination links must keep the authorization label.
- **Intent navigation:** edit `data/routes.json`. Refer to stable project IDs; never duplicate a project URL or description in a route.
- **Presentation:** edit `scripts/build.mjs`, `scripts/art.mjs`, or `assets/`. Preserve the existing URL, project anchors, and static links without JS.
- **Agent contract:** edit `scripts/activity.mjs` and its tests. Preserve IDs and v1 fields unless explicitly migrating consumers. Do not emit discovery candidates or unlisted repositories.
- **Refresh/deploy:** edit `scripts/sync.mjs`, `scripts/snapshot.mjs`, and `.github/workflows/refresh.yml` only for that assignment; preserve cached recovery and native Pages.
- **Generated:** never hand-edit `index.html`, `sitemap.xml`, `activity-map.json`, `llms.txt`, or `dist/`. The integration owner rebuilds once after parallel changes. Never hand-edit the discovery snapshot.

Run `npm test && npm run build && npm run check`. Report actual evidence separately from anything not verified in a deployed browser. Use focused PRs; do not change deployment/settings outside authorization.
