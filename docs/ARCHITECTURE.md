# Activity Map architecture

## Two ways in, one catalog

- Human: home → task route → selected projects → original website/repository. The old featured cards, search and index remain.
- Agent: `/llms.txt` → `/activity-map.json` → route `projectIds` → `projects[].destinations` → primary source. No JS, tool credentials or repository crawling required to navigate the index.

```text
data/sites.json          approved public project metadata
data/routes.json         profile + task intent + ordered project IDs
data/discovered.json     last complete public Pages discovery snapshot
        │
        ├─ snapshot may resolve a curated project's public website
        └─ never turns a candidate into a published project
        ↓
scripts/lib.mjs           visible projects and resolved URLs
scripts/activity.mjs     validated v1 public projection
        ↓
scripts/build.mjs        HTML + activity-map.json + llms.txt + sitemap
        ↓
GitHub Pages main/root  / + stable file and anchor URLs
```

## Ownership for parallel work

| Task | Primary inputs | Do not change casually |
|---|---|---|
| Curate a project | `data/sites.json` | Route IDs, workflow |
| Adjust route intent/order | `data/routes.json` | Project descriptions/URLs |
| Change design and interaction | `assets/`, `scripts/build.mjs`, `scripts/art.mjs` | Public data schema |
| Change agent contract | `scripts/activity.mjs`, its tests and this doc | v1 IDs, scopes, URL semantics |
| Change discovery/CI | sync/snapshot scripts and refresh workflow | Content selection; Pages source |

Tasks can run in separate worktrees. Assign one integration owner to reconcile data references and regenerate the outputs; do not try to hand-merge generated HTML or JSON. If both an ID and its references must change, use one PR, treat existing anchors as public, and document any migration.

## Public v1 contract

- `schemaVersion` is a major compatibility indicator. `canonical` is the site root.
- `profile` supplies the minimum public orientation. `scope` constrains what this directory represents.
- `routes[]`: `id`, `code`, `title`, `summary`, `useWhen`, `page`, and a non-empty ordered `projectIds` array. Project IDs are foreign keys; routes may overlap without duplicating records.
- `projects[]`: one visible approved record per `id`, with `title`, `description`, `category`, its anchor `page`, and `destinations[]`. Destination `kind` is `website` or `repository`; `access` is `public` or `authorization-required`. The latter is not authorization.
- `discovery.lastPublishedSnapshot` refers to the last published discovery snapshot; it isn't activity recency, link health, or a completeness guarantee.

Only explicit allowlist entries can appear in the generated map. This index is not a private-work inventory or an entitlement list. A discovery-only entry or a hidden project cannot be referenced by routes; build fails for broken references. New projects go through explicit verification and curation. The original private activity map is not used as a data source here.

## Verify and recover

`npm test && npm run build && npm run check` exercises model validation and checks parity across public artifacts. Use a PR for changes; preview two screen sizes and open at least one route, try directory search, and inspect both Agent URLs. After merge confirm native Pages and inspect the served files. Roll back by reverting the merge per [maintenance](MAINTENANCE.md).
