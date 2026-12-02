---
ctime: 2026-12-02 00:52
isIntegrated: false
---

%%[[_static/templater/[T]reflections|Link To Template]]%%



## Search: Original Requirements

### OPEN ISSUES
- **Indexing:** What should be indexed, and should it come from generated `public/` HTML or an in-memory representation? Decide how transcluded content is indexed and navigated when assessing the index's complexity.
- **Page search:** Can title, filename, and path matching—including partial terms across path components—work with Pagefind, or is a separate page index needed? Determine exact page-ranking rules and content-result ordering.
- **Queries and highlighting:** Test Pagefind's defaults for exact phrases, unquoted words, and irrelevant common-word highlighting; explore whether mixed queries such as `the anima "inside"` are supported.
- **Index size and files:** Check which features still need Quartz's existing index and measure search downloads. Clarify the preferred limit of 10 generated files or shards and investigate whether and how it can be controlled.
- **Build and development:** Determine how indexing fits production builds and local preview, including updates when content changes.
- **Result navigation:** Determine how to locate the selected passage, reveal its folded ancestors, scroll and flash it, and fall back safely if it cannot be located. Design a reduced-motion alternative.
- **Search state:** Assess keeping the query across closing and SPA navigation in memory versus session storage; avoid disproportionate complexity.
- **Interface details:** Choose the desktop opening shortcut and visual styling; evaluate the 50 ms debounce on real devices. Work out keyboard interaction for expanding passages and switching between groups of unequal length.

### Direction

> Search. BUT. C:/Users/Taras/Dev/_other/pagefind-main 
> we do our own search based on page find. I tested a bit quartz's one. Insufficient.
> C:/Users/Taras/Dev/_other/quartz/search-main for the source code (but don't read those files, use explore if you want to figure out something, don't want your context bloated by those files)
>
> So I created a phase at __obsidian__/phases/007 and we'll discuss this and then start creating docs to do it properly. 
> There's also docs for pagefind in C:/Users/Taras/Dev/_other/pagefind-main/docs/content/docs 
> For now - I don't know what we should do. I guess like top-level discussion whether we can do it? 
>
> I don't want plugin though. as an internal feature, if it's possible and makes sense.

### Problems, Goals, and Preview

> fuzzy search is bad (I can search the anima, it'll highlight on the page all 'the' words), doesn't support "exact match" search, issues with foldings, poor scrolling position, vault is kinda small but already index is like 2 megabytes, also I want to be able to search content + pages, with custom search it's easy to do 2-mode search or maybe single mode and boost index of pages)
>
> more customization too, which is good as well. 
>
> for preview - don't care really at this stage. We can use default ones that I guess the package provides as demo/default? list of plain text results I mean. 
>
> with privacy - don't care too, quartz sorts already what shouldn't be in the public, and I guess that we'll generate index based on public? 
>
> So there's many-many issues with current search. I want to make it properly

### Further Requirements and Open Questions

> idea to search whether there's still need in the index - is good as well. As far as I know - there's none, because explorer and search uses it, but we'll check later. 
>
> also additional my requirement - we can limit amount of files (or shard?) for the search to generate. I would prefer 10, for now. Don't research it, just lock it down. 
>
> For pages - I would say we need combined search. Two modes might be too much. We'll just group pages in smaller separate block within the same search window, or maybe we'll have paged results. Like by default we show text, if one needs pages - we show pages. But I'm unsure on this one. probably we'll start by just boosting pages a bit. And also we must think through what to select for pages search, because it may be unclear. 
>
> and also we must discuss public/ index generation. (just to lock it down in reflection)
> because I'm not sure again. On another hand - maybe we don't need to index generated public, but maybe process the in-memory representation before it gets out as files? Maybe it'll be easier or something? So yeah, we definitely need to discuss how and what to index. 
>
> About your question. Ideally though - the anima "inside" maybe? like combined queries if that's possible. 
> for the anima - I don't know for now. because I don't want it to highlight the everywhere, you know... but on another hand if query is anima animus without quotes - then yeah, it's useful to search each word separate or both together.

## Decisions So Far

- Build site-owned Search using Pagefind; fuzzy search is not a requirement.
- Use one combined search for pages and content, rather than separate search modes. Show page results simply with slightly distinct styling; show content results with context around the match.
- Simple text results are sufficient for now; rich previews are not a priority.
- Discuss quoted phrases, unquoted words, and mixed queries; their precise matching and highlighting rules remain open.
- Folding, scrolling, and highlighting are important navigation goals, not discarded work.

## Results GUI Decisions

- **Separate groups:** Show page and content matches in separate groups within one search window. The same page can appear in both groups.
- **Pages:** Use compact results in a scrollable list, aiming to show roughly five on a phone. Display the title prominently and the path in smaller, subtler text; omit the `.md` extension. Show the strongest matches first; exact ranking rules remain open.
- **Finding pages:** Match the displayed title, filename, and path. Partial terms across path components should work, e.g. `psy jung anim` finding `Psychology/Jung/anima.md`. Whether this needs a separate index remains open.
- **Content:** Group multiple matching passages under their page. Show each passage short by default (roughly two lines, with the match near the middle where practical), with a subtle control to expand it to roughly five–seven lines of context. Multiple passages can remain expanded independently.

## Query Approach

- Start with Pagefind's default query behavior; test it against real examples and add or change behavior only where an important requirement isn't met. Fuzzy search is not a requirement.
- Verify exact phrase search, useful highlighting without irrelevant common-word highlights, and partial page-path matching. Explore mixed queries such as `the anima "inside"`; support is not yet promised.

## Search Window Decisions

- A Search button in the existing sidebar/header position opens a window over the current page; on mobile, the window uses most of the screen.
- A desktop keyboard shortcut opens Search and focuses the input. The specific shortcut remains open.
- Escape, a close button, or clicking outside closes the window. Detailed visual styling remains open.
- Search as the user types, with a **50 ms debounce** after input changes; pressing Enter is not required to start a search. Evaluate responsiveness on real devices during implementation.
- **Window states:** When the field is empty, show a short prompt such as “Search titles, paths and content.” Show a no-results message when nothing matches and a clear error with a retry option if Search is unavailable. Do not show a loading indicator.

## Reopening Search

- Prefer preserving the current query when Search closes and across SPA navigation, if it can be done without disproportionate complexity. Consider keeping state in memory without destroying Pagefind or resetting on navigation, or using session storage; the mechanism remains to be investigated.
- Show the current query, trimmed to fit, in the Search button when a query exists.
- When Search opens with an existing query, select its text so typing replaces it; the user can otherwise keep or edit it.
- Persistence after a browser refresh and restoration of exact result scroll position or expanded passages are not essential at this stage.

## Keyboard Navigation

- Use left/right arrows to move between the Pages and Content groups, and up/down arrows to move through results within the current group. Enter selects a result; Escape closes Search.
- Show visible, subtle keyboard-shortcut hints in the Search window, like the supplied screenshot, so users can discover the controls.
- Work out details such as expanding passages and moving between groups of unequal length during design.

## Content Result Navigation

- Selecting a passage opens its page, reveals the folded headings or lists hiding it, scrolls it comfortably into view, and briefly highlights the relevant match with a distinct flash around it. The highlight does not persist on the destination page.
- If the exact passage cannot be located, fall back to a relevant section or the top of the page rather than scrolling to an unrelated match. The exact fallback and highlighting behavior remain to be designed.
- For keyboard navigation, left/right arrows edit text while the search input has focus and switch groups when navigating results. Further interaction details remain open.
- Selecting a **page result** opens the top of that page without seeking or highlighting a content passage, even when the same page also appears in Content.
- Selecting a content result should lead to the specific passage shown, rather than an arbitrary occurrence. To reach other occurrences, return to Search and select another result or use the browser's Find on page; no separate next/previous match controls are needed. The user notes that browser Find already integrates with Folding.
