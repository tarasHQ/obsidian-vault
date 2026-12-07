---
publish: true
title: Search Occurrence Fixtures
id: md-tests-search
---

# Search Occurrence Fixtures

Labelled examples for comparing Pagefind results with the rendered page. Labels identify the examples; search behavior is to be observed rather than assumed.

## Punctuation and words

### P01 — punctuation inside a phrase

The archivist wrote the? anima beside the sketch.

### P02 — same phrase without punctuation

The conservator wrote the anima beside the sketch.

### P03 — punctuation surrounding a phrase

The label reads: “silver lantern!” before the next sentence.

### P04 — punctuation within a compound

A blue-green notebook rests near a well-known doorway.

### P05 — configured symbols

The note contains alpha+beta, tag#marker, user@domain, and cost$value.

### P06 — more configured symbols

The examples are left<right, gain%rate, red&blue, group(item), and list[entry].

### P07 — case and accents

The Café keeper recorded a résumé for NAÏVE visitors.

### P08 — word forms

A runner was running while another person runs.

### P09 — negative candidate

The card mentions sandstone beside the river.

## Inline formatting and text boundaries

### I01 — bold

A quiet **velvet** harbor appears on the map.

### I02 — italic

A quiet *copper* harbor appears on the map.

### I03 — link

A quiet [marble](./code.md) harbor appears on the map.

### I04 — inline code

A quiet `paper` harbor appears on the map.

### I05 — a word split by formatting

The sign says inter**oper**able beside the entrance.

### I06 — entity and whitespace

A bread &amp; butter parcel rests here.

The second line has a soft
line break between words.

## Repeated occurrences

### R01 — repeated in one paragraph

First: amber compass. Middle: amber compass. Last: amber compass.

### R02 — repeated across paragraphs

North marker: violet beacon sits beside the wall.

South marker: violet beacon sits beside the wall.

### R03 — identical short contexts

A visitor noted the hidden orchard beyond the gate.

A visitor noted the hidden orchard beyond the gate.

A visitor noted the hidden orchard beyond the gate.

## Blocks and structures

### B01 — heading with searchable text

#### Midnight observatory

The heading above is a separate instance from this paragraph.

### B02 — list items

- A lantern hangs above the narrow staircase.
- A painting hangs beside the circular staircase.

### B03 — neighboring paragraphs

At the end of this paragraph stands the boundaryalpha

boundarybeta begins the next paragraph.

### B04 — neighboring list items

- This item ends with listalpha
- listbeta begins the next item.

### B05 — table cells

| Label | First cell | Second cell |
| --- | --- | --- |
| T01 | cellalpha | cellbeta |
| T02 | a golden kettle | a wooden spoon |

### B06 — syntax-highlighted code

```ts
const message = "crimson telescope"
const label = "quiet satellite"
```

### B07 — Mermaid diagram

```mermaid
graph LR
    A[Emerald garden] --> B[Ivory bridge]
```

### B08 — collapsed callout

> [!note]- Folded fixture
> A folded passage contains the sapphire umbrella.

## Negative lookup

Invent a unique term at test time and confirm whether it returns any results. A term written on this page would itself be indexed.
