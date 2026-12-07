---
ctime: 2026-12-02 00:52
isIntegrated: false
---

[← Project](../../_project.md)

# P 007 - NAME_OF_THE_PLAN
%%[Internal User Link to Template]([T]plan.md) LLMs should ignore both the link and the paths it hints on%%

## Description & Meaning
%%A few sentences about rough direction of the plan, just to get initial constraints on brainstorming. Goals and visions that will sustain meaning in the user through the whole process of planning and implementation%%

> [!summary]  
> ### Description
> Description 
> 
> 
> ### Visions
> > [!success] 
> > Vision on success. What about implementing these goals pulls you into enthusiasm? 
>
> > [!failure] 
> > Vision on failure. What if you fail to implement this? Is there something negative that pushes you into action?

## Documents
%%Dataview query for user. Renders list of documents from phase's inner folders. %%

```dataview
TABLE WITHOUT ID
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/_reflections")), (f) => f.link) AS "Reflections",
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/ideas")), (f) => f.link) AS "Ideas",
  map(filter(rows.file, (f) => startswith(f.folder, this.file.folder + "/artifacts")), (f) => f.link) AS "Artifacts"
FROM ""
WHERE startswith(file.folder, this.file.folder + "/") AND file.path != this.file.path
SORT file.name ASC
GROUP BY true
```

---

## Persistent Storage
%%Bullet list only for important high-level things that MUST persists between steps. AS CONCISE AS POSSIBLE. %%
- Work in stages: indexing; a Search window with separate Pages and Content groups; occurrence navigation and layout; and visual styling at the end. The agreed desktop sidebar Search and mobile journey are recorded in [Search experience decisions](./artifacts/search-experience-decisions.md); a preview pane is not planned.
- Content discovery uses Pagefind over rendered HTML; page title/filename/path discovery uses separate metadata and matching. Content results initially identify candidate pages, not independently selectable passages. Pagefind word locations are not browser offsets.
- The parent task orchestrates focused, self-contained `discuss` tasks. After the user returns with an implementation summary, update the plan and steps. Indexing was handled in the current task because its context was already available.
- Indexing and the first site-owned Search window are implemented. An occurrence-results, navigation, and sidebar implementation pass now exists, but its checks, browser behavior, and end-to-end verification remain open; Step 04 is not marked complete. Defer overall visual styling until the functional work is verified. Root-hosted Pagefind URLs looked plausible previously, but destinations and watch behavior still need verification; see Steps 01–03.

## Exploration
%%Contains related exploratory knowledge to make initial exploration in the task more efficient.%%

- ### Links To Related files
  %%Format is a link inside inline codeblock [file-size-in-kb-from-explore-tool] - 1-2 sentence description of files contents and how it's related to the whole phase.%%
	- ##### Created Files
		- `custom-features/search/` - site-owned indexing emitter and module README; read the README first.
	- ##### Modified Files
		- `quartz.ts`, `quartz.config.yaml`, `quartz/styles/custom.scss`, `package.json`, `package-lock.json`, `custom-features/sidebar/` - Search integration, dependencies, configuration, styling and overlay placement.
	- ##### Context Files
		- `__obsidian__/docs/AGENTS.md` - entry point to the project for LLMs.
		- `__obsidian__/phases/007/_reflections/initial-reflection.md` - Search requirements and diagnostics; the newer four-stage direction supersedes selectable passages where they differ.
		- `__obsidian__/phases/007/artifacts/passage-diagnostic/results.md` - isolated Pagefind fixture results and limitations.
- ### Exploration Tips
  %%Free form. Concise. For more precise exploration. Goal is to avoid misleading/wrong/inefficient exploration. Optional. Should be really concise though %%
	- Distinguish saved rendered HTML, Pagefind's processed text, and the live browser page. Folded callouts and site-owned heading/list Folding use different mechanisms.

---
---
---

## Steps
%%Initial Planning records agreed high-level entries here: ○ heading + link to the future step file, with 1-4 paragraphs of scope/context. No step files created or READY labels yet. List steps descending between 99 and 00.%%
%%Only where naturally useful, add "### Parallel Implementation Groups" above the step list with columns: Group | Steps | Writing | Start after. One row per group (P1, P2, etc.), any number of member steps. Writing: Together = one writing task, then parallel implementation; Separately = separate writing tasks allowed. Start after = implemented prerequisites. Add [P1], etc. to member headings. Writing Steps verifies feasibility; don't reshape cohesive work just to create groups. Omit the table/tags when no groups are worthwhile.%%

### ◎ [99 - End Of The Phase](./steps/99-end.md) 
**READY**
Finalize the phase — meta-reflection on what worked, long-term knowledge extracted so plan info can safely die-off, frontmatter set, phase archived.

### ◉ 84 - EXTRA - Site-Owned Theme Toggle
**IMPLEMENTED**
%%Replaced the Quartz darkmode toggle with a site-owned toggle using shared sun and moon icons, an animated transition, and mobile-specific placement. Preserved saved-theme behavior and synchronized browser theme-color with the header's CSS color. Chrome PWA updates live; iOS Safari's notch area updates after reload but not live when toggling.%%

### ◉ 83 - EXTRA - Mobile Header And Dark Presentation
**IMPLEMENTED**
%%Added a 100vh body minimum for the observed iOS Safari appearance, a theme-colored mobile header with a pure-black dark mode, and a 5px header-edge fade that remains visible when the header hides. Darkened the warm dark-mode page gradient.%%

### ◉ 82 - EXTRA - Scroll-Aware Mobile Header
**IMPLEMENTED**
The existing Quartz header slot remains rendered once inside the site sidebar. A separate sidebar controller hides the mobile header on downward scrolling and reveals it on upward scrolling, without moving the navigation panel; keyboard focus also reveals header controls.

After trying scroll-following and faster toggle behavior, the interaction was adjusted using the TurnTrout navbar as a reference: a 35px direction threshold, a 0.4-second slide, and a visible area near the top based on 50px or the header height, whichever is greater. The latest timing still needs device verification. The rewritten Search should keep its full-screen interface independent of the moving header.

### ◉ 81 - EXTRA - Instant Page Scroll Reset
**IMPLEMENTED**
%%Changed Quartz's new-page scroll reset to be instant, preventing a visible upward scroll when navigating from a scrolled page. Back/Forward restoration, heading links, and search's scroll-to-match remain separate.%%

### ◉ [80 - EXTRA - Floating Controls](./steps/80-extra-floating-controls.md)
**IMPLEMENTED**
%%Separated the floating controls from the sidebar and added responsive menu, scroll-to-top, and two-stage article-end/page-bottom buttons.%%

### ○ [05 - Search Visual Styling](./steps/05-search-visual-styling.md)
After the functional Search and layout work, discuss and refine the overall visual presentation on desktop and mobile. The current styling is not approved; decide the appearance through iteration rather than prescribing it in advance.

### ○ [04 - In-Page Search, Sub-Results and Layout](./steps/04-in-page-search-and-sub-results.md)
Discuss and implement searching within a selected rendered page and presenting useful sub-results, including how users navigate matches, reveal folded content, scroll and highlight, with a safe fallback when a match cannot be identified. Define what sub-results represent and how they relate to page-level results; Pagefind positions are not browser offsets, and its processed text can differ from the live page.

Follow the agreed desktop and mobile journey in [Search experience decisions](./artifacts/search-experience-decisions.md), including the sidebar layout and per-occurrence results. Investigate feasibility and verify relevant existing Search behavior and result links as integration requires; defer overall visual styling to Step 05. Detailed implementation remains to be designed.

### ◉ [03 - Site-Owned Search Window](./steps/03-search-window.md)
**IMPLEMENTED**
A site-owned window provides separate Pages and Content groups, on-demand loading and keyboard interaction. Visual styling, focused review and verification of later interaction changes remain open; Content results open pages without in-page seeking.

### ◉ [02 - Page Discovery](./steps/02-page-discovery.md)
**IMPLEMENTED**
Fuzzysort matches page titles and paths using separate metadata; real-data ranking, current test coverage and result destinations need follow-up.

### ◉ [01 - Search Indexing](./steps/01-search-indexing.md)
**IMPLEMENTED**
Site-owned Pagefind content indexing and separate page metadata are in place. A build and browser query succeeded; root-relative URLs were observed with the corrected base setting, but destinations, watch updates and other follow-up checks remain unverified.

%% Future implementation details will be scoped through focused discussions. Steps 04 and 05 are high-level plan entries; their step files have not yet been written. %%

### ◎ [00 - Start Of The Phase](./steps/00-start.md) 
**READY**
The flow is to start the planning in the right state of mind and with the properly prepared phase



%%
### Info On Steps
- `state` - state of the step's contents
	- `condensed` or `◉` - after implementation's completion flow, state was condensed to be token-efficient. 
	- `full` or `◎` - high level and implementation blocks are written and step is ready for implementation.
	- `high-level` or `○` - high-level scope is agreed, but low-level implementation is not written. A plan entry may exist before its step file is created.
	- `placeholder` - minimal file to just hold the place until there's time to do high-level/implementation blocks
- `status` - `ready/postponed/implemented/skipped` - self-explanatory statuses.
%%

---
---
---

## Meta-Plan Reflection
%%Plan structure, navigation, planning workflows, exploration, execution. Meta stuff. To improve meta plan%%
### User-issues
- 
### LLM-issues
- Where LLM had troubles with this "system of projects"? (if it had any)
	- 




