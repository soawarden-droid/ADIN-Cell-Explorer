# ADIN Cell Explorer

**Biology in simple words.** Every living thing is built from cells — tiny rooms full of tiny workers. Cell Explorer lets a student tap each part of an animal, plant or bacteria cell and learn, in plain language, what job it does and why it matters.

![ADIN Cell Explorer preview](screenshot.png)

## The problem

Cell diagrams in textbooks are walls of hard names — *mitochondria, endoplasmic reticulum, Golgi apparatus* — with no story attached. Students memorise the words for the exam and forget them a week later, because nobody told them what each part actually *does*.

## What it does

- **Explore a cell** — switch between animal, plant and bacteria cells. Tap a dot on the diagram (or a name in the list) and read that part's job in simple words: the nucleus is "the control office", mitochondria are "the power stations", the Golgi is "the post office". 16 parts in total, each with its size and one memorable fact. Search by name or by job ("energy", "wall", "DNA").
- **Compare cells** — one honest table of all 16 parts across the three cell types, plus the big idea: animal and plant cells keep DNA in a nucleus; bacteria don't.
- **Size lab** — real scale maths. How many bacteria fit across a human hair? (About 35.) Microscope maths with worked steps: photo size ÷ magnification = real size. And a diffusion slider showing why cells stay small — surface grows slower than volume (surface/volume = 3 ÷ radius).
- **Quiz** — 10 generated questions (job → part, nickname → part, true/false where-is-it) with an explanation after every answer and a final score.

## How to use

Open `index.html` in any browser. That's it — one file, works fully offline, no account, nothing leaves your device. Works on phone and computer.

## Tests

The pure logic core (cell data, search, compare, size/microscope/diffusion maths, quiz generator) lives inside `index.html` between `CORE-START`/`CORE-END` markers and is tested by extracting it:

```
node tests/run-tests.js
# 51/51 tests passed
```

Tests cover textbook facts (animal cells have no chloroplast or cell wall; bacteria have no nucleus or mitochondria), exact maths (hair ÷ bacteria = 35 across; 30 mm photo at 1000× = 30 µm real), and the quiz generator across 50 seeds (10 questions each, answer always present, options unique, deterministic per seed).

## Honest status

- Educational tool for learning biology — **not medical advice**.
- Diagrams are simple maps, not to scale; real cell parts move and change shape.
- Sizes are typical textbook values; real cells vary a lot.
- One fixed set of 16 parts and 3 cell types. No accounts, no tracking, no network calls.

## License

MIT — see [LICENSE](LICENSE).

Built by ADIN — adin-company.netlify.app
