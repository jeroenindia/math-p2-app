# How the tests are designed

The papers copy the **structure** of real Pathom 2 tests. The questions themselves are new, because the real
papers are copyrighted (one is marked "do not distribute").

## Real papers studied

| Paper | What was taken from it |
|---|---|
| [พว. (IAD) end-of-term test, term 2, 2560](https://www.krupatom.com/wp-content/uploads/2020/02/%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%84%E0%B8%93%E0%B8%B4%E0%B8%95-%E0%B8%9B.2-%E0%B9%80%E0%B8%97%E0%B8%AD%E0%B8%A12-60.pdf) | The format: 30 points, 60 minutes, 20 questions with ก ข ค, then 2 written problems of 5 points. Item types for time, division, volume, shapes, patterns and mixed sums. |
| [แบบทดสอบปลายภาคเรียนที่ 1 ป.2, set 1](https://pubhtml5.com/hqgc/trqu/basic/) (50 items) | Item types and number sizes for term 1: reading numbers, place value, comparing, order, patterns, + and − to 1,000, missing numbers, length, weight, money stories, multiplication. |
| [Item analysis for a term 2 final, ป.2 เล่ม 2](https://fliphtml5.com/jzqtt/dfig/%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%AD%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%87%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%84%E0%B8%93%E0%B8%B4%E0%B8%95%E0%B8%A8%E0%B8%B2%E0%B8%AA%E0%B8%95%E0%B8%A3%E0%B9%8C_%E0%B8%9B.2_%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1_2/1/) (20 items) | The weight of volume, picture graphs and mixed operations, and the difficulty mix. |

Left out on purpose, because the current IPST books (2560 curriculum) do not teach it in Pathom 2: satang coins, nets of
solids and perimeter.

## Blueprints (`js/exam.js`)

| Test | Choice questions (1 point) | Written (5 points) |
|---|---|---|
| Mid-year, end of term 1 | Ch 1: 6, Ch 2: 5, Ch 3: 3, Ch 4: 3, Ch 5: 3 | Ch 2, Ch 5 |
| End of year, end of term 2 | Ch 6: 4, Ch 7: 4, Ch 8: 3, Ch 9: 3, Ch 10: 3, Ch 11: 3 | Ch 10, Ch 6 |
| End of year, whole year | spread over Ch 1–11 | Ch 5, Ch 10 |

Written problems: number sentence 2 points, answer 2 points, unit 1 point. On screen the working itself cannot be
marked; use the printed paper for that. The short size has half of everything in 30 minutes.

The paper number is the random seed: paper 1 is the same for everyone, every time. Schools differ, so ask the
teacher which chapters are tested and use the chapter chooser.

Grades: 80% = 4, 75% = 3.5, 70% = 3, 65% = 2.5, 60% = 2, 55% = 1.5, 50% = 1.
