# งานวัดคณิต ป.2 – Math Fair P2

A maths learning app for children in Thai Pathom 2, in **Thai and English**. It follows the IPST (สสวท.)
textbooks and workbooks *คณิตศาสตร์ ป.2 เล่ม 1 and เล่ม 2* (11 chapters). It runs in any web browser on a phone,
tablet or computer, works offline, and needs no server or installation.

## What it does

| Need | Where in the app |
|---|---|
| Thai ⇄ English | **ไทย / EN** at the top of every screen. The same question stays on screen in the other language, also in the middle of a test. |
| Learn | Every chapter has a **cartoon lesson** (the cat Nap-Dao, the chick Khai-Tom and the turtle Cha-Cha) with narration and subtitles, and links to the official **IPST teacher videos** for the same book section (Thai, internet needed). |
| Practise | 59 topics that carry the section numbers of the textbook and workbook. New questions every time, with pictures. |
| Explanations | After **every** answer, right or wrong: the answer, numbered steps in the book's own method, and a picture. They can be read aloud. |
| Games | 14 games: balloons, memory, skip-counting frog, number train, detective, toy shop, ribbon cutting, market scale, feeding monkeys, clock, water puzzle, shape hunt, target numbers, picture graph. |
| Tests | **Mid-year** (chapters 1–5) and **end-of-year** (chapters 6–11, or the whole year), five fixed papers each, plus midterms and a test on chosen chapters. Timer, marks, Thai grade, weak topics, full explained answer key. Papers can be printed. See [docs/TEST_DESIGN.md](docs/TEST_DESIGN.md). |
| Workbook | **Check my workbook**: type a sum from the book and the child's answer; the app marks it and shows every step. |
| Rewards | Stars, and a shelf with 24 fair prizes. |

## Run it

- **Computer:** open `index.html`.
- **Phone or tablet:** publish the folder with GitHub Pages (Settings → Pages → branch `main`, folder `/`), open the link and choose *Add to Home screen*.
- **One file:** `dist/math-p2.html` holds the whole app.

Reading aloud uses the voices of the device. If Thai is silent, install a Thai voice (Android: Settings → Text-to-speech;
iPhone/iPad: Settings → Accessibility → Spoken Content → Voices). Without a voice the cartoons still play with subtitles.
Progress is kept in the browser of that device.

## Project layout

```
index.html                  page shell; loads the files below in order
css/app.css                 all styling, including print
fonts/                      Mali typeface (open font licence, OFL.txt)
js/core.js                  bilingual text, numbers in words, seeded random, saved progress
js/art.js                   every picture: friends, blocks, clocks, scales, shapes, graphs
js/explain.js               step-by-step methods for + − × ÷ and mixed sums
js/questions.js             question types, word-problem builder, topic list
js/topics/                  the question makers, two or three chapters per file
js/chapters.js              the 11 chapters and their cartoon scripts
js/exam.js                  test blueprints, building and marking papers
js/sound.js                 reading aloud and sound effects
js/ui.js                    buttons, number pad, explanation panel, pop-ups, prizes
js/cartoon.js practice.js checker.js tests.js   the screens
js/games.js, js/games/      frame for games, and the games
js/app.js                   start-up, navigation, home and chapter pages
tools/                      checks and the single-file builder
docs/                       test design, adding content, bug list
```

## Checking and building

```
node tools/check_questions.js       makes about 75,000 questions and checks sums, answers, options and both languages
python3 tools/walkthrough.py        sits tests, answers all topics and opens all cartoons in Chrome
python3 tools/build_single_file.py  rebuilds dist/math-p2.html
```

The scanned books are not part of this project: they are copyrighted by IPST. All questions, drawings and
cartoons here are original.
