# Adding content

- **A question type:** add a function to the `make` list of a topic in `js/topics/`. Return `Q.num`, `Q.pair`, `Q.pick` or `Q.story`, always with `ask` in Thai and English and with `steps` (the explanation).
- **A topic:** call `MP.topic(id, sections, name, videoNumbers, makers)`. The id starts with the chapter: `c5…`.
- **A cartoon scene:** add `s(who, mood, thai, english, art)` to the chapter in `js/chapters.js`.
- **A game:** `MP.game(id, chapter, colour, icon, name, how, start)` in `js/games/`.
- **A test paper:** add a blueprint to `PAPERS` in `js/exam.js`.

Then run `node tools/check_questions.js`. It fails when a sum is false, an answer is missing or a language is empty.
