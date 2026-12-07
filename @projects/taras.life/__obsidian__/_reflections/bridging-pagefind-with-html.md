---
ctime: 2026-12-06 23:30
isIntegrated: true
---

%%[[_static/templater/[T]reflections|Link To Template]]%%

###### Meta-reflection (On completion)
%%Awareness to avoid repeating friction or to improve what works%%
%%issues/friction/inconvenience. Also sometimes I reflect on high cost-low reward topic/issue. I need to be aware of those.%%
- 
---
## Remember
- If reflection is successful - act upon it right away. 
	- Use advantage of the brain filled with relative knowledge. It's easily compensates cognitive exhaustion.
- Highlight insights in the reflection. 

---

## Problems & Goals
%% To prevent drift from the initial target and ending the reflection without answering on what it was about%%
- **Navigation**
	- The issue is that pagefind's result has indexes inside formatted pagefind's index, not in real page's HTML. Which means there's no good and reliable method to click on result and then navigate to exactly that result on the page, especially if we have multiple occurrences. 
- **Highlight**
	- A bit easier issue, but still. cross-element highlight isn't straightforward. But I suppose if we solve navigation issue - highlight will be solved with it automatically. 

---

## Raw
%%Free-form reflection with no rules%% 
- Ok. This issue is tough and I just not competent enough to crack it. 
- So what I thought. There's changes that can be done on pagefind's fork side. Like I can add additional context for each indexed word/phrase so it's easier to locate it. The issue? - index files would be huge. I don't want people to download like 10 megabytes when the website will grow. So that's a no go. 
- Another approach is from the client's side. Like If I search `"the anima"` - I need to load the page, somehow selectively strip HTML or something like that, and find `the anima` phrase. But that is a dud too. Because what if I have like 10 occurrences of those - how would I know which one corresponds to 10 results in pagefind's search window. So that's a dud as well. 
- Another idea was to use excerpts that are provided with results. Because they have context around highlighted phrase in pagefind. And I can take all occurrences on the page and find which one has most similar context around it. But I have a feeling there would be infinite amount of edge cases that I'll need to handle. 
- ---
- Now, another idea is to use search to show excerpts with found result. BUT to not navigate. Just like tell - this page has X results and each result has Y context surrounding it. That's fallback. But still, doesn't feel right. Because it's not convenient. To click on like 10000 words page, and know that somewhere there's the phrase the user seeks. 
- ---
- So what else can I do. Obviously this must be something unusual, which makes it unlikely to find. 
- So from the pagefind, right now I have indexed page content, which basically means instead of HTML it's just indexed words. 
- And from client side I have HTML. Where a phrase can span across multiple elements. So like even if I do browser's ctrl + f on html file with "the anima" query, where the is normal text and anima is in bold (which means it's 2 elements) - I won't find "the anima". 
- ---
- But I'm pretty sure I can find a word. Like first of all - I doubt pagefind would index a word that is like **an**ima or an~~nima~~. So that's a start. Ok. Ok. 
- So, again. I have a result. that gives me excerpt + how found result is integrated in that excerpt. Then, what I need to do, is to do a simple ctrl + f search of each word before result
- So like if excerpt is "in my dream I met ==the anima== that was angry" - where the anima is highlighted in the in pagefind - now I need to just:
	- find each occurrence of "anima" or "the". No. No. I think that **better way is to find all occurrences of each word**, that way I'll have 300 of "the" and 5 of "anima". 
	- And now all I need is to... well. "all I need is to just" is a wrong phrase. That's a lot. 
	- Like I found anima. now I need for each occurrence to measure distance to "the" somehow. Because edge cases like "the dream told me about anima" will pass if I don't make sure that somehow that "the" is right before "anima". 
- Ok. reset. 
- Another approach. I can **progressively expand context** if there's very similar results (I mean similar context surrounding them). Instead of just having fixed amount of words to search
- Also I need to look for words before and after. That's crucial too. 
- Ok, but that's not a solution. 
- Here's how I see it now. you take only excerpt provided by the pagefind. find all occurrences of "the" and "anima". Then, continuing example above, you find all occurrences of "met" (before) and "that" after. Now all you need... "all you need" yeah. 
	- The issue with "met the blah-blah-blah anima blah-blah that". Like. But wait. Let's imagine we have those blah-blah example, and then true phrase with exact excerpt. By searching - you're looking for an index in a string. Simple as that. Then all you have to do - is to when we have word "the" with highest index before word "anima". Like it's just stupid. You sort it in asceding order because you go through the pate in ascending order. Hash set/dictionary/whatever is used for hashed lookup for key words from result. 
	- so you would have an array of the, array of anima, array of a word before and an array of a word after. I mean array of indexes. Ok. stop. I making it too complex. here's what I mean. 
	- we have 30 results of "the anima", 500 of "the" word and 70 of "anima". 
	- Nah. Nah. stop. Doesn't work like what you think, because you'll be searching words in html, since you need to actually get the element (I guess). 
- reset. again.
	- But again. some words may interfere with html code... like if I search for "img" word. just blind search on html will bring me image tags as well. I can edge case tags, but then what if I/user needs to find a tag on the page as plain text, or in code. 
	- But I would say this is still good, because chance of conflicts is really low. But still I feel like there's something better. But I would run this through LLM so it can cover me in areas where I lack knowledge
- **calculate on click, not by default** - a big win, since this is performance hungry. user clicks a result in search - you calculate and then navigate. If there's 100 results - you don't calculate all of them at once. Especially because you won't have the html unless that page is opened, but even then. 
	- on another hand, it would be kind nice to see all matches when the page is opened. Especially on phones it's a big win. Oh, Oh. It's actually a kinda win in performance, because those words will overlap, if there's enough of them in excerpts. Which means that if you have 30 results, that have "before" as a word that precedes "the anima" in like 10 occurrences - then you don't need to calculate it separately 10 times. Especially it's growing issue, because in that case, a single phrase would need to go on another words to deduplicate. And there may be overlaps too. And also that found word, does basically what 2 searches do. It deduplicates one occurrence, and marks another occurrence as duplicated (in case this another word repeated multiple times. )
- ---
- Ok. Talked with LLM. Supposedly it's possible to map text elements with their position in the DOM or whatever. Nuance is text element may be a paragraph, not a word. So idea would be to scan all text elements, and then extract all words I guess? Nah... on per word extraction there may be issues with symbols which I also included in pagefind search. So that will conflict with such per-word extraction because "where symbol between words go?". 
- So, instead. Text element contains precise text. No questions about it.  
- For ease of understanding - I'll imagine that mapping to dom would happen magically and automatically. Like it's just there. Because I don't know how it'll work in code. But LLM seems to be pretty sure that it'll work.
- Now. I have words from page find. 
- At first I would think that I need to find all text nodes that contain whole phrase or first/last part of it. So instead of searching whole html - I will search separately in each text node. and idea is that if I have a phrase between 2 nodes - they must be near. Like one node ends with first part of the phrase, and next node starts with last part. Seems like doable. IF I can have those nodes sorted in the same order they appear visually. 
- ---
- Ok, progress. LLM helped. Sadly after it overloaded me with like 10 worse approaches that were "perfect". 
- Now question is about 
	- how to look for whitespaces/punctuation
	- pagefind may return results that span through mermaid nodes or table cells
	-

## PLAN LOW LEVEL TOO
Puer wants to stop when he's high. Bring him to the ground. 