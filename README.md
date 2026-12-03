# Lu Tao · Activity Map / Project Atlas

A curated, automatically refreshed project index at **https://hilt21.github.io/**.

A human activity router and machine-readable entry point for rail engineering, AI systems, and creative experiments. Warm paper, cobalt blue, large typography, original animated SVGs, and an interactive route map. Static HTML first; navigation works without JavaScript.

## Start here

- Human: [activity routes](https://hilt21.github.io/#activity) or [curated project index](https://hilt21.github.io/#projects).
- Agent: [llms.txt](https://hilt21.github.io/llms.txt) for orientation, then [activity-map.json](https://hilt21.github.io/activity-map.json) for stable IDs and links.
- Maintainer: [AGENTS.md](AGENTS.md) and [architecture](docs/ARCHITECTURE.md).

## Develop

Requires Node.js 22+. No package installation or production JavaScript dependencies.

```sh
npm test
npm run sync
npm run build
npm run check
```

`index.html`, `assets/`, `robots.txt`, `sitemap.xml`, `activity-map.json`, and `llms.txt` are served from the repository root by GitHub Pages. `dist/` is an ignored copy for local previews. Always edit `scripts/build.mjs`, `scripts/art.mjs`, `assets/`, `data/sites.json`, or `data/routes.json`; the publication artifacts are generated.

## Curation and automatic discovery

- `data/sites.json`: approved destinations, descriptions, ordering, category, featured status, and access labels. Set `visible: false` to hide an entry. The `repo` field links a curated entry to discovered metadata.
- `data/discovered.json`: last complete discovery snapshot and unlisted candidates. Discovery candidates stay separate from the public project list until explicitly curated.
- Public repository listing only. Private, forked, archived, and root navigation repositories are excluded.
- Pages API supplies the published URL when accessible. A 404 may mean insufficient cross-repository Pages permissions; a valid public repository homepage is the fallback, recorded as `urlSource: repository-homepage`. Without either source, synchronization fails rather than inventing an address.
- Discovery does not automatically publish a new destination. Approve it in `data/sites.json` with suitable copy and visibility.
- External sites are explicitly curated. Cloudflare DNS inventory is not connected in this version.
- Any incomplete API run preserves the entire previous snapshot. Builds continue from that snapshot and the workflow reports failure after publication.
- Cross-repository discovery uses the public API. No PAT is required. The repository-scoped Actions token is used only for this repository's commit and Pages rebuild.

## Refresh and deployment

`.github/workflows/refresh.yml` runs on main pushes, manual dispatch, and daily at **08:25 Asia/Shanghai (00:25 UTC)**. GitHub schedules are best effort.

It tests, discovers, builds and checks the index. A changed discovery snapshot updates the published content and triggers a bot commit and explicit native Pages rebuild. Unchanged discovery results retain the last published snapshot timestamp, skip the bot commit and skip the redundant rebuild; the successful check remains visible in Actions logs. Manual dispatch always requests a rebuild for recovery. GitHub Pages must publish from `main` / root. The explicit rebuild is necessary for `GITHUB_TOKEN` bot commits, which cannot trigger Pages themselves. A PR runs read-only tests/build/check without syncing or publishing.

See [maintenance](docs/MAINTENANCE.md) and [verification](docs/QA.md) for current operating boundaries and evidence.
