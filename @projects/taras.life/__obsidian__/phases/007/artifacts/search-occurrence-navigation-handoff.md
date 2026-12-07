# Search occurrence navigation: discussion and handoff

> **Later implementation update:** This document records the earlier diagnostic, not current implementation status. The user subsequently accepted occurrence order as a best-effort tie-breaker for identical matches, declined an index/page version check, specified the five-second `Exact position on page is not found` fallback at page top, and chose the current developer rule against reduced-motion handling. An implementation pass now exists in `custom-features/search/`; its build and end-to-end behavior remain unverified. Earlier stricter duplicate wording and open questions below are historical.

## Purpose and status

Self-contained handoff for Phase 007 and a fresh implementation/design task. It records the discussion, decisions, proposed navigation direction, evidence, and unresolved questions. It does **not** claim that occurrence navigation or the full occurrence-results UI has been implemented. The existing Search journey is documented in [search-experience-decisions.md](./search-experience-decisions.md); its older feasibility notes about Pagefind returning only the first quoted phrase are superseded by the documented custom-fork `phraseMatches` API.

## Product decisions

- Keep separate Pages and Content groups. Group Content results by page, with one result per occurrence in page order. Show five initially, with an expanded scrollable list allowing access to all identified occurrences. Do not impose an arbitrary occurrence cutoff.
- Ordinary searches use Pagefind `words`; fully quoted searches use the fork's `phraseMatches`. Use `occurrenceExcerpts({ offset, limit })` to request individual excerpts. Pagefind decides which forms match, including non-literal variants; don't require the typed query to appear literally.
- Selecting a page result opens the page top. Selecting a content occurrence should open its page, find that particular occurrence, reveal folded ancestors, scroll it comfortably into view, and briefly highlight it, including text split across inline elements.
- Large Search and mobile Search close on selection; desktop sidebar Search stays open across navigation. The sidebar/mobile journey and other UI details remain as described in the Search experience artifact.
- If the selected occurrence cannot be identified confidently, open the page without an uncertain jump and display a small message. Do not silently navigate to another identical occurrence. A false-positive Search result is not permission for a wrong jump.
- Keep tables and Mermaid searchable. Cross-cell and cross-Mermaid matching/navigation do not need special support for now; accept that Pagefind can return results whose navigation falls back. The user accepts that Mermaid search is tricky and plans to tell users this; no further Mermaid indexing project is requested here.
- If the specific visual container of a selected occurrence can be identified confidently but exact visual text highlighting is not meaningful, the user accepts highlighting the correct diagram/container instead. If its identity cannot be established confidently, use the normal fallback. Do not silently generalize this to highlighting a paragraph containing several indistinguishable text occurrences.
- **Pagefind extra characters:** the user decided to leave `includeCharacters: "<>%$#@&()[]+"` removed because the setting caused search issues. `custom-features/search/siteSearchIndex.ts` currently uses the default Pagefind character configuration. This is a deliberate site-wide decision, not an unresolved experiment. Do not restore the setting or pursue more comparison tests as a prerequisite without a new user request.
- Transclusions were explicitly outside the child fixture investigation. A possible future `.transclude` exclusion was discussed but **not implemented or settled**. Current `siteSearchIndex.ts` has no such exclusion. Do not assume transclusions are excluded from Search; revisit their product policy separately when needed.

## Current implementation boundary

- The site-owned Search window and Pagefind index exist. Content results currently open a page without seeking to an occurrence. Occurrence-result UI, sidebar Search, exact navigation, highlight and associated coordination are future work.
- The user confirmed the deployed site uses the **standard custom Pagefind build**. The fork is installed and its basic browser API was smoke-tested; no distribution reintegration is needed.
- `custom-features/search/siteSearchIndex.ts` reads rendered `ContentPage` HTML, marks the article for Pagefind in an in-memory copy, and passes the full document to Pagefind. It does not add that marker to the emitted page. Other page types are not guaranteed content-search coverage.
- `content/_static/markdown-tests/search.md` is a published fixture created in the child task. It may be discoverable in normal builds/deployment. Preserve it and the user's current edits to `custom-features/search/README.md`.

## Instruction conflict to resolve before implementation

The existing Search experience decision requests reduced-motion handling, while `__obsidian__/docs/DEV_RULES.md` currently says “Don't use reduced motion.” Do not silently choose between them: clarify the intended current rule with the user before implementing related motion behavior. The same rules require discussing proposed tests with the user, and restrict unsolicited accessibility scaffolding.

## Pagefind data and extraction

The fork's documented API in `\\wsl.localhost\Ubuntu-24.04\home\taras\projects\pagefind\docs\content\docs\custom-fork-changes.md` provides:

- Fully quoted `phraseMatches` as distinct, page-ordered inclusive `{ start, end }` Pagefind indexed word/segment ranges, including overlaps. They are **not** character offsets or DOM positions. An empty array can mean metadata-only matching and does not mean the page result is invalid.
- Ordinary `words` positions. Ordinary multiword searches can return individual positions for different terms, not just an adjacent whole-query phrase.
- `occurrenceExcerpts({ offset, limit })` returns each selected position/range, `excerpt` HTML with `<mark>` around the occurrence, and `plain_excerpt`. `offset` counts occurrences, not words; fragment data is loaded lazily and shared with `data()`. Excerpt page text is escaped, but `plain_excerpt` is unescaped and must be rendered as text. The method's output and Search UI still require correct handling of metadata-only results, batching, and large occurrence counts.
- `data()` supplies processed page content, URL, metadata and anchors. Anchors record indexed positions at encountered IDs, not a complete mapping from every indexed unit to its originating live text node.

Focused exploration of the actual WSL fork reported that its HTML parser combines text and normalizes it before assigning indexed positions. It ignores certain elements including SVG by default, can insert separators and periods at block boundaries, and doesn't treat closed folds as automatically excluded merely because they are hidden. Indexed search forms and displayed processed content are not identical: punctuation can be removed from lookup forms while retained in excerpts. These are source-exploration findings, not blanket proof for every configuration or language.

## Child diagnostic: setup and observed results

The user ran browser DevTools checks with the served fixture `/_static/markdown-tests/search`, the local `static/pagefind/pagefind.js`, and `baseUrl: "/"`. The initial checks used the former custom `includeCharacters`; later the user rebuilt after removing it and confirmed previously failing quoted Mermaid label searches worked. The later `Remark42` check was also with the default configuration. Initial output proves behavior of the served page/index, but their build freshness was not independently established. A development WebSocket warning appeared; the Pagefind diagnostics nevertheless completed. No automated test suite was run.

| Case | Actual observation | Implication |
|---|---|---|
| `"the anima"` | Returned both `the? anima` and `the anima`; the marked excerpt retained `?` in the first. | Literal query matching would miss a valid result; marked occurrence text is more informative. |
| Other punctuation | `“silver lantern!”` and `alpha+beta,` appeared marked including surrounding or trailing punctuation in tested excerpts. | Do not assume marked text always excludes punctuation, or adopt a universal stripping rule from a few cases. |
| Ordinary `the anima` | Many positions for the common word `the`; `the?` and `anima` could be separate marked occurrences. | Ordinary multiword results are individual matched positions, not only the complete phrase. |
| Variants | `cafe` found `Café`; `running` found marked `runner`, `running`, and `runs.`. | Match the selected occurrence's returned text, not necessarily the typed query. |
| Formatting | Quoted phrases across bold, italic, link and inline code were found. `interoperable` was one indexed occurrence although the live word occupied three text nodes. | Ordered text nodes and a browser range can potentially handle cross-element text; production mapping was not tested. |
| Duplicates | Three `amber compass` occurrences within one paragraph and three `hidden orchard` occurrences in identical paragraphs came back in page order. | Pagefind ordering is a useful candidate tie-breaker on a corresponding page; not proof for stale or modified pages. |
| Blocks/tables | `"boundaryalpha boundarybeta"` matched across paragraphs with an added period; `"cellalpha cellbeta"` matched across cells with added periods absent from live cell text. | A valid Pagefind result's marked excerpt need not be a literal DOM slice. Do not remove table results merely because cross-cell navigation is deferred. |
| Entity | `"bread butter"` returned zero for `bread &amp; butter` under the former `includeCharacters` setting. | No general entity/default-configuration rule follows from this test. |
| Code and fold | `"crimson telescope"` returned a highlighted-code occurrence with literal quote marks; `"sapphire umbrella"` returned text in a collapsed callout, present in live DOM. | Code is split across spans; fold visibility is separate from finding text. The inspection omitted whitespace-only code nodes. |

No actual DOM-range mapping, scroll, temporary highlight, unfolding, SPA navigation, controlled stale-index case, or production navigation matcher was tested. The earlier hand-written fixture demonstrated selected cross-formatting mappings only; a separate real-page diagnostic opened two nested fold ancestors for a unique phrase, but did not establish repeated-match identity or the full navigation workflow.

### Mermaid details

The initial fixture's emitted source `A[Emerald garden] --> B[Ivory bridge]` appeared in Pagefind `content`, whereas the user observed live Pele SVG text nodes for the visible labels. With the former character setting, quoted `"Ivory bridge"` returned no page, while `"Ivory bridge]"` did; unquoted `ivory` and `bridge` individually found it. After the user removed the extra characters and rebuilt, the previously failing quoted label searches worked.

With Pagefind defaults, on the separate code example `F[Remark42 widget]`, the visible diagram says `Remark42 widget`, but `Remark42` and quoted `"Remark42 widget"` did not find the page. `Remark`, `42`, `Remark 42 widget`, and `FRemark42` did find it in the observed checks; a returned source mark such as `F[Remark42` does not literally equal the visual SVG label. The attached identifier is a supported explanation but the exact internal reason was not verified. This is a lookup limitation, not merely a navigation limitation. The user accepts Mermaid's tricky search behavior; don't silently add a source-to-label transformation or change what is indexed.

## Proposed navigation direction — not yet an approved algorithm

The user prefers a practical **site-side text/context approach**, not further Pagefind-fork changes or a full browser reproduction of Pagefind's indexed-position rules. Favor useful Pagefind search results, even if some are false positives, over aggressively filtering them out. The selected occurrence still must not be silently mapped to an uncertain different occurrence.

1. On occurrence selection, retain a serializable descriptor including destination page, selected occurrence and its order/context. Pagefind positions are useful for **page order and identity within the result set**, not assumed to be live DOM offsets.
2. On the destination page, traverse relevant article text nodes in **document order** and retain references and offsets. Folded contents remain in the DOM and are candidates even while closed. Explicit selectors/boundaries can exclude irrelevant nodes or handle special regions; decide these based on actual site behavior and fixture results.
3. Create a temporary searchable representation of text pieces that preserves a route back to actual nodes. This can join a phrase spanning several nodes without requiring per-word extraction or altering the HTML. Document order normally corresponds to article reading order, but isn't guaranteed to equal visual order when content is transformed or rearranged.
4. Begin from the selected occurrence's marked Pagefind excerpt, not the typed query. Find candidate text ranges; use progressively expanded surrounding context where useful. Preserve punctuation when it maps literally; don't broadly ignore all punctuation merely to make a match appear. Pagefind-added separators, whitespace, and marked source syntax require explicitly designed handling or fallback.
5. When equivalent candidates remain, use their order in the Pagefind occurrences versus the corresponding DOM candidates as a practical tie-breaker. Group equivalent occurrences appropriately rather than pairing the overall Nth result with the Nth raw text match. This may require examining more occurrences than the first five displayed, without imposing a silent cutoff. Ordinary multiword positions and different word variants need particular care.
6. Resolve the chosen start/end to a browser `Range`, reveal folded ancestors via the existing integration, scroll to the actual range or verified visual container, and briefly highlight it across elements. Native browser `Range`/CSS Custom Highlight and mark.js/alternatives are candidates; no package or fallback has been selected or tested. Native highlighting avoids wrapping page text but browser support needs verification; mark.js has its own text representation and must not be assumed to translate Pagefind positions.
7. If evidence is insufficient or the relevant representation was replaced, open the page and show the agreed small message. The exact message and fallback position remain open. Loading/calculation should happen for the selected page on click, not all result pages while the user types; reuse only a map that remains valid for the current page.

### Important safety limit of context and order

Progressively expanding context can distinguish many otherwise similar passages, but it cannot establish identity when two passages and their context are identical or when index and page differ. Count mismatches can be detected; equal counts alone are not proof. For example, an old indexed identical passage could be removed while another identical passage is added elsewhere, leaving equal counts but changing which occurrence is selected. A deterministic tie-breaker is not automatically correct.

The user originally required no silent wrong-occurrence jumps. Whether a lightweight page/index revision check, stronger independent verification, or some other rule is needed before accepting ordering remains unresolved. Do not present a 99% success rate, exact safety guarantee, or exhaustive coverage as measured. If the proposed matching rules cannot satisfy the chosen guarantee, explain the trade-off and discuss it rather than silently relaxing the requirement.

### Other considered architectures

- **Full browser reconstruction of Pagefind positions:** possible candidate but the user considers reproducing index normalization and positional mapping too complex and unreliable. Not the leading direction.
- **Pagefind fork provenance hints:** exploration reported that HTML structure is flattened in `pagefind/src/fossick/parser.rs` before positions are assigned in `pagefind/src/fossick/mod.rs`; source-to-position information would need to be carried through normalization and exposed to the browser. This may be more authoritative, but size and maintenance are unmeasured, and the user prefers not to increase fork complexity. Keep on hold, not asserted impossible.
- **Existing anchors / generated block IDs:** may narrow the search but do not independently distinguish multiple identical occurrences in a block. Explore semantics before relying on them. Fork exploration reported that anchor markers can introduce spaces, so indiscriminately adding IDs might alter tokenization and requires tests.
- **Excerpt similarity alone / fuzzy reattachment:** can find a plausible place, not necessarily the selected one. Do not use as a silent recovery when identity is ambiguous.

## Navigation coordination to design

- Handle both selection on the current page and navigation to another page. Use Quartz navigation rather than manually assigning `window.location` or managing browser history. `quartz/components/scripts/spa.inline.ts` emits `prenav` and `nav`; DOM references and ranges do not survive page replacement reliably.
- Keep sidebar Search state across navigation as specified in the Search journey; modal/mobile Search closes. Do not assume the existing overlay controller already implements sidebar persistence.
- Coordinate async page/render readiness, including diagrams. Prevent stale selections or async callbacks from scrolling/highlighting after a newer selection or navigation. Avoid arbitrary delays as a correctness guarantee.
- `custom-features/folding/siteFoldingBrowser.ts` listens for `beforefragmentscroll` and immediately opens relevant heading/list fold ancestors; one prior diagnostic demonstrated two nested ancestors opening. Callouts can use a different folding mechanism: inspect/test them rather than assuming this event handles every fold.
- Range highlighting and scrolling are separate from identifying a match. Long paragraphs and scrollable code may need range-aware scrolling. Clean up temporary highlights and DOM references on navigation; evaluate actual browser behavior and user-approved motion requirements.

## Focused verification for the next task

Discuss tests with the user in accordance with `__obsidian__/docs/DEV_RULES.md`; do not treat this list as authorization to add an automated suite. Use `content/_static/markdown-tests/search.md` as the starting fixture and extend only where valuable. A reliable oracle must independently identify the **expected rendered instance and range**, not merely compare highlighted text.

1. **Identity:** identical phrases and identical surrounding context, multiple matches within one paragraph, and independent known expected locations; no-match and ambiguous cases; ordinary multiple terms and overlapping phrases.
2. **Formatting and punctuation:** text across bold/italic/link/code and a word split across formatting; question marks and punctuation actually preserved in excerpts; accents, variants, whitespace, entities and Pagefind-inserted block separators. Verify behavior under the current default character configuration, not only the earlier configuration.
3. **Content structures:** headings, lists, within-cell table text and cross-cell results; highlighted code with whitespace; Mermaid source versus live SVG and correct-container handling where identifiable. Do not silently eliminate tables or Mermaid from Search.
4. **Visibility/lifecycle:** heading/list folds and callout folds, same-page and cross-page SPA navigation, sidebar persistence, rapid successive selections and stale async work; actual temporary highlight across nodes and scrolling in real browsers.
5. **Mismatch and cost:** controlled old-index/new-page and new-index/old-page cases, including identical counts but changed instances; long notes and large occurrence lists. Record **correct**, **safely declined**, **wrong**, and **unknown** separately. No controlled stale-index or production-performance test has yet been run.
6. **Transclusions:** currently indexed unless another verified rule excludes them; the user excluded them from the child fixture. Discuss desired policy before implementing or claiming exclusion, then test repeated rendered instances if support remains in scope.

## Files and source evidence

- `__obsidian__/phases/007/artifacts/search-experience-decisions.md` — agreed Search journey; its older quoted-occurrence feasibility note predates the fork API.
- `__obsidian__/phases/007/artifacts/passage-diagnostic/results.md` and `__obsidian__/phases/007/_reflections/initial-reflection.md` — earlier observations and their limits.
- `content/_static/markdown-tests/search.md` — published, labelled child-task fixture; `content/_static/markdown-tests/code.md` — Mermaid follow-up example.
- `custom-features/search/README.md`, `siteSearchIndex.ts`, `SiteSearchController.ts` — site Search behavior, current default Pagefind character configuration and result handling. Respect the user's README edits.
- `custom-features/folding/README.md`, `siteFoldingTree.ts`, `siteFoldingBrowser.ts` — heading/list folds and reveal event.
- `quartz/components/renderPage.tsx`, `transcludeScope.ts` — transclusions before final rendering and scoped copied IDs; `quartz/components/scripts/spa.inline.ts` — navigation lifecycle and fragment scrolling.
- Fork WSL path above: `custom-fork-changes.md`; exploration of `pagefind/src/fossick/parser.rs`, `mod.rs`, `splitting.rs`, `pagefind/src/fragments/mod.rs`, `pagefind_web_js/lib/coupled_search.ts`, `excerpt.ts`, and related browser types supplied source-level findings. Those source explorations are not a substitute for a fresh browser/build test.
- `C:/Users/Taras/Dev/rust/pagefind/docs/content/docs/` — documentation exploration found Node `excludeSelectors` and `data-pagefind-ignore`; documentation availability does not mean the site currently excludes `.transclude`.

## Next conversation / decisions

1. Agree on an explicit, testable context-matching and punctuation policy using the real fixture findings; decide which candidate matches are confident enough and when to decline. Do not assume all marked excerpts map literally.
2. Resolve how to meet the no-wrong-duplicate requirement when Pagefind and the live page might be out of sync; decide whether a lightweight version check is warranted. Counts/order alone cannot guarantee it.
3. Decide details of fold types, diagram-container fallback, cross-block results, same-page navigation and highlight mechanism; respect the decision to keep tables and Mermaid searchable and accept Mermaid lookup limitations.
4. Resolve the reduced-motion instruction conflict with the user before implementing. Discuss valuable tests and scope; then plan or implement in a clean task. Keep user-facing Mermaid limitation wording for later product/UI work, as requested by the user.

No production occurrence navigation, Pagefind fork modification, additional indexing exclusion, automated test suite, or performance guarantee was created by this discussion.
