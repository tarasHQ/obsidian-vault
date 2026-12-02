---
status: implemented
state: condensed
---

[← PLAN](../_plan_007.md)

# 01 — Search Indexing

## Description

Implemented the site-owned indexing foundation for the new Search: a Pagefind content index based on rendered Quartz HTML and separate metadata for page discovery. The existing Quartz Search remains in place; this step did not implement the new interface or in-page navigation. Implementation is complete, with verification and follow-up work noted below.

## Design and behavior

- `quartz.ts` registers `siteSearchIndex()` through Quartz's emitter extension point. A normal `npx quartz build` produces the search data without a new build script or changes to Quartz core. Pagefind is pinned to `1.6.0` as a development dependency.
- The emitter runs after the page dispatcher writes HTML and Quartz prepares its in-memory `ctx.contentIndex`. For each entry with rendered HTML, it parses the complete document, marks the `ContentPage` article with `data-pagefind-body` **in memory**, and supplies the document to Pagefind. The emitted page is not modified. The whole document remains available for metadata while the marked article limits indexed body content.
- Under the selected Quartz output directory, `static/pagefind/` contains the Pagefind bundle and `search-pages.json`, whose records contain `slug`, `filePath`, and `title`. These are metadata only: page matching, partial path matching, and ranking are future work. The emitter uses the in-memory index, not `static/contentIndex.json`, whose emitter runs in parallel.
- Both outputs start from `ctx.contentIndex`, which excludes entries Quartz marks unlisted. Page metadata can include page types without a `ContentPage` article; content-search coverage for those types is not guaranteed. Missing rendered HTML is skipped with a warning; multiple matching articles, no indexed articles, and other indexing errors fail the build.
- The bundle is staged before replacing the previous output. The emitter attempts to restore the previous bundle if installation fails; this is not a single atomic switch and recovery cannot be guaranteed for every filesystem failure.
- Watch rebuilds are intended to regenerate the index. Quartz may not re-render an unchanged host page when its transcluded source changes, so watch output can contain stale host HTML; a fresh full build re-renders it. The user accepted this limitation as a README note rather than a Quartz core fix.

## Verification and known limitations

- The user reported a successful normal build after an initial emitted-path issue was fixed. The preceding build output reported **297 content pages and 297 page records**; the final successful build's counts were not independently reported.
- A browser test loaded `/static/pagefind/pagefind.js` and returned 20 candidate pages for `"the anima"`. This checks loading and one query, not complete coverage or relevance. Returned URLs incorrectly began with `/static/`.
- The identified client configuration is `await pagefind.options({ baseUrl: "/" })` before searching on a root-hosted site. It has **not yet been verified**; a path-prefixed deployment needs its actual base path. Check returned URLs, titles, and that a result opens the intended page.
- Watch updates, custom output directories, the latest type/format checks, and production deployment have not been verified by the reported build. Cloudflare's production build command is managed in the dashboard; no dashboard or CI changes were made.
- The empty, unregistered `custom-features/search/buildSearchIndexes.mjs` was left by an interrupted attempt. Remove it when a deletion method is available **only if it remains empty and unchanged by the user**.

## Follow-up for later work

- Verify the Pagefind base URL, titles, and result destinations; test watch updates for an added/edited term and a deletion or rename. Check custom output paths and applicable type/format/tests as needed.
- Review which generated or non-`ContentPage` pages belong in each output, whether missing HTML should remain a warning, and whether the future UI needs additional page metadata. The user does not use unlisted pages; do not silently change the existing contradictory configuration comment or setting.
- Investigate code, Mermaid, transclusions, and differences between indexed text and the live page when designing in-page search. Collapsed callouts use a mechanism separate from site-owned heading/list Folding.
- Measure Pagefind download/fragment behavior and evaluate caching separately. No fragment limit or cache policy was chosen, and no traffic measurement was reported.
- Pagefind locations are positions in processed text, not browser offsets. Earlier diagnostics do not prove exact occurrence mapping or general SPA navigation; the earlier pre-navigation selectable-passages idea was set aside.

## Related files

- `custom-features/search/README.md` — module entry point, scope, output, base-URL requirement, and watch limitation.
- `custom-features/search/siteSearchIndex.ts` — indexing emitter; `quartz.ts` registers it.
- `package.json`, `package-lock.json` — pinned Pagefind dependency.
- `__obsidian__/phases/007/_reflections/initial-reflection.md` and `__obsidian__/phases/007/artifacts/passage-diagnostic/results.md` — earlier requirements and evidence; the plan's newer four-stage direction supersedes the selectable-passages direction where they differ.
