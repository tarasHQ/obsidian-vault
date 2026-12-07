# Search experience decisions

This artifact records the agreed direction for Phase 007's Search journey, occurrence results, and basic layout. It supersedes earlier exploratory ideas where they conflict, including the original reflection's suggestion to navigate other occurrences only by reopening Search or using browser Find. These are product decisions to guide Step 04, not a claim that the behavior is implemented or technically verified. Overall visual styling remains for Step 05.

## Search and results

- Keep a single Search experience with separate **Pages** and **Content** groups. The same page can appear in both groups. Page discovery remains separate from content search: page results match titles and paths, while content results use Pagefind.
- Both groups are independently collapsible on desktop and mobile. Start both expanded. Collapsing a group keeps its heading and count visible and preserves its results and query. Do not automatically collapse groups while typing.
- Group Content occurrences under their page. Show one result per matching occurrence, with a compact excerpt of surrounding text. Do not merge nearby occurrences into a combined passage, even if their excerpts look similar. Do not add proximity-based passage ranking; use page order for occurrences within a page.
- Show the first five occurrences per page initially and a per-page hit count. The count is intended to count occurrences, not grouped passages. Clicking **Show all** expands that page's occurrence list to approximately twice its initial visible height, enough for roughly ten excerpts; the expanded list is scrollable and provides access to all identified occurrences, not just ten. **Show less** restores the initial view.
- Do not impose a maximum excerpt length for now. Keep the whole match visible, add useful context, and avoid cutting words unnecessarily where practical. The amount of surrounding context and exact layout remain to be evaluated on real content. An ellipsis can indicate truncated context.
- The fork's `occurrenceExcerpts` produces individual excerpts using `excerptLength` and `excerptEllipsis`. The current implementation requests 18 words of context including the match and uses `…` where context is truncated; the fork preserves a longer matched phrase in full.

## Queries and help

- Keep Pagefind's default content-query behavior as the starting point. Unquoted multiword queries such as `anima dream` can find a page containing both terms even when they are apart; show individual matching occurrences rather than requiring the terms to be close together. Quoted queries search for a phrase.
- Do not filter common words such as `the`, `in`, or `of` out of unquoted searches. This can produce many occurrences and can make the first five noisy; accept that trade-off for now rather than adding special ranking or filtering rules.
- Add a discoverable Search help button explaining unquoted words, quoted phrases, and why avoiding common words in unquoted queries can reduce noise. The final wording should reflect verified behavior.
- Rely on Pagefind's defaults for capitalization, punctuation, and word variations. A word form Pagefind considers a match should be treated as a match even if it is not a literal copy of the input. Mixed quoted and unquoted query syntax is not a requirement for now; no custom behavior is promised.
- Do not switch to phrase search by default or introduce custom multi-phrase OR syntax as part of this direction.

## Desktop journey

### Large Search window

- Keep the existing large-window layout and Pages/Content grouping as the starting point; detailed visual styling comes later.
- Left-clicking a page result closes Search and opens the top of that page. Left-clicking a content occurrence closes Search, opens its page, and attempts to navigate to that occurrence.
- Provide a visible layout button near the search input. Clicking it moves Search into the compact sidebar layout without opening a result. Animate the transition toward the sidebar. The user subsequently clarified that the current developer rule applies: do not add reduced-motion handling.

### Sidebar Search

- Place the compact Search panel above Explorer, without replacing Explorer. Preserve the current query and results while switching layouts and navigating pages so users can click through results while reading.
- Left-clicking a page result opens its page; left-clicking a content occurrence opens its page and attempts to navigate to that occurrence. Search remains open in the sidebar in both cases.
- Close sidebar Search with Escape, a close button in the compact panel, or right-click anywhere on the page. Right-click is an exit action only: it does not open the entry under the pointer. While sidebar Search is active, it replaces the normal browser context menu; outside this mode right-click behaves normally.
- Do not build a legacy-style preview pane for this direction. Evaluate the basic experience first; additional keyboard shortcuts are deferred.

## Mobile journey

- Use full-screen Search with the existing Pages/Content arrangement and compact excerpts. Selecting a result closes Search and opens the page, attempting to navigate to the selected occurrence when applicable.
- There is no sidebar Search layout or sidebar toggle button on mobile. Pages and Content can still be collapsed independently to make better use of the space left by the on-screen keyboard.
- Keep the current layout as the starting point. Mobile-specific CSS and further refinement can be considered later. The exact boundary between desktop and mobile layouts remains open.

## Occurrence navigation and fallback

Selecting a content occurrence should identify that particular occurrence, reveal any folded ancestors hiding it, scroll it comfortably into view, and briefly highlight it. A page result instead opens the page at the top without seeking to a content occurrence.

If the occurrence cannot be reasonably mapped, open the page at the top and show `Exact position on page is not found` at the top center for five seconds. Sidebar Search remains open when it was already open. The user accepts occurrence order as a practical tie-breaker for otherwise identical matches; it is best effort, not a guarantee, and no page/index version check is planned.

## Feasibility and follow-up

- Pagefind locations are positions in its processed text, not direct positions in the live page. Verify occurrence identification, counting and navigation against real Quartz output, formatting across elements, repeated or identical text, folds, transclusions and SPA navigation. Identical-match ordering is an accepted best-effort guide, not proof of identity.
- The custom Pagefind fork now reports distinct quoted-phrase ranges in `phraseMatches` and individual excerpts through `occurrenceExcerpts`. These are indexed positions, not browser offsets; mapping to the rendered page remains best effort.
- Ordinary-query counts use Pagefind's reported `words` positions and quoted-query counts use `phraseMatches`. “Show all” must not silently impose an arbitrary cutoff. The fork can match nonliteral word forms; live-page navigation uses the returned marked text, not the typed query.
- Check whether Pagefind's generated excerpts and settings can support any part of the one-occurrence-per-result display, or whether site-owned excerpt generation is needed.
- Verify Search state across SPA navigation, result destinations, fold reveal, scrolling, temporary highlighting, and safe fallback. Test long expanded lists for responsiveness and the desktop/mobile layouts on real devices.
- Keep detailed styling and additional keyboard shortcuts for later. This artifact does not create an implementation step or assert that existing Search has already been fully verified.
