/*
 * chapters.js — the 11 chapters of the IPST Pathom 2 mathematics books and
 * the cartoon lesson for each one.
 *
 * A cartoon is a list of scenes:
 *   s(who, mood, thai, english, art)   art is a function that returns HTML
 */
"use strict";

(function () {
  const { b, art: A, explain: X } = MP;
  const s = (who, mood, th, en, art) => ({ who, mood, say: b(th, en), art });
  const big = (html) => () => `<div class="big-sum">${MP.L(html)}</div>`;

  MP.chapters = [
    {
      n: 1, term: 1, color: "#e8336d", icon: "🔢", name: b("จำนวนนับไม่เกิน 1,000 และ 0", "Numbers to 1,000, and 0"),
      video: [
        s("cat", "happy", "สวัสดี เราชื่อนับดาว วันนี้มานับของในงานวัดกัน", "Hello! I'm Nap-Dao. Let's count things at the temple fair!", () => A.groups(4, 5, "🎈")),
        s("chick", "wow", "นับทีละ 5 เร็วกว่านับทีละ 1 นะ 5, 10, 15, 20", "Counting in fives is faster than counting in ones: 5, 10, 15, 20!", () => A.groups(4, 5, "🎈")),
        s("turtle", "think", "จำนวน 3 หลัก มีหลักร้อย หลักสิบ และหลักหน่วย ดู 243 สิ แผ่นใหญ่ 2 แผ่น แท่ง 4 แท่ง ชิ้นเล็ก 3 ชิ้น", "A 3-digit number has hundreds, tens and ones. Look at 243: 2 big squares, 4 rods and 3 small cubes.", () => A.blocks(243)),
        s("cat", "happy", "เลข 2 ใน 243 มีค่า 200 เลข 4 มีค่า 40 เลข 3 มีค่า 3 จึงเขียนเป็น 200 + 40 + 3", "The 2 in 243 is worth 200, the 4 is worth 40, and the 3 is worth 3. So 243 = 200 + 40 + 3.", () => A.placeTable(243) + `<div class="big-sum">200 + 40 + 3</div>`),
        s("chick", "think", "จะเทียบ 352 กับ 347 ให้ดูหลักร้อยก่อน เท่ากัน แล้วดูหลักสิบ 5 มากกว่า 4 ดังนั้น 352 มากกว่า 347", "To compare 352 and 347, look at the hundreds first. They match! Then the tens: 5 is more than 4. So 352 is greater than 347.", big("3<u>5</u>2 &gt; 3<u>4</u>7")),
        s("turtle", "happy", "จำนวนคู่จับคู่ได้หมดพอดี จำนวนคี่จะเหลือ 1 เสมอ", "Even numbers make pairs with none left over. Odd numbers always have one left.", () => A.groups(3, 2, "🍡", 1)),
        s("cat", "wow", "เก่งมาก! ไปฝึกนับในงานวัดกันเลย", "Great! Now let's practise at the fair.", () => A.numberRow([100, 200, 300, 400, null], "+100")),
      ],
    },
    {
      n: 2, term: 1, color: "#f5b400", icon: "➕", name: b("การบวกและการลบไม่เกิน 1,000", "Adding and subtracting to 1,000"),
      video: [
        s("turtle", "happy", "วันนี้ช้าช้าจะสอนการตั้งบวก ค่อย ๆ ทำทีละหลัก จากขวาไปซ้าย", "Today I, Cha-Cha, will show you column adding. Go slowly, one place at a time, from right to left.", big("158 + 265 = □")),
        s("chick", "think", "หลักหน่วย 8 บวก 5 ได้ 13 เขียน 3 แล้วทด 1 ไปหลักสิบ", "Ones: 8 plus 5 is 13. Write 3 and carry 1 to the tens.", () => A.column([158, 265], "+", null, { 1: 1 })),
        s("cat", "happy", "หลักสิบ 5 บวก 6 บวกที่ทดมา 1 ได้ 12 เขียน 2 ทด 1 หลักร้อย 1 บวก 2 บวก 1 ได้ 4 คำตอบคือ 423", "Tens: 5 plus 6 plus the carried 1 is 12. Write 2, carry 1. Hundreds: 1 plus 2 plus 1 is 4. The answer is 423!", () => A.column([158, 265], "+", 423, { 1: 1, 2: 1 })),
        s("turtle", "think", "ต่อไปการลบ 841 ลบ 406 หลักหน่วย 1 ลบ 6 ไม่พอ ต้องกระจายจากหลักสิบมา 1", "Now subtracting: 841 take away 406. In the ones, 1 is not enough to take 6, so take 1 from the tens.", () => X.sub(841, 406).art()),
        s("cat", "happy", "11 ลบ 6 ได้ 5 หลักสิบเหลือ 3 ลบ 0 ได้ 3 หลักร้อย 8 ลบ 4 ได้ 4 คำตอบคือ 435", "11 minus 6 is 5. Tens: 3 minus 0 is 3. Hundreds: 8 minus 4 is 4. The answer is 435.", () => X.sub(841, 406).art()),
        s("chick", "wow", "อย่าลืมตรวจคำตอบ เอา 435 บวก 406 ต้องได้ 841", "Don't forget to check: 435 plus 406 must make 841!", big("435 + 406 = 841 ✓")),
      ],
    },
    {
      n: 3, term: 1, color: "#d6409f", icon: "📏", name: b("การวัดความยาว", "Measuring length"),
      video: [
        s("cat", "happy", "ริบบิ้นเส้นนี้ยาวเท่าไร วางปลายริบบิ้นให้ตรงเลข 0 บนไม้บรรทัด", "How long is this ribbon? Put its end at 0 on the ruler.", () => A.ruler(0, 7, "#e8336d")),
        s("chick", "think", "ถ้าไม่ได้เริ่มที่ 0 ล่ะ เส้นนี้เริ่มที่ 3 จบที่ 9 ต้องเอา 9 ลบ 3 ได้ 6 เซนติเมตร", "What if it does not start at 0? This one goes from 3 to 9. So 9 minus 3 is 6 centimetres.", () => A.ruler(3, 9, "#19a7b8")),
        s("turtle", "happy", "ของที่ยาวมากใช้หน่วยเมตร จำไว้นะ 1 เมตร เท่ากับ 100 เซนติเมตร", "For long things we use metres. Remember: 1 metre is 100 centimetres.", big(b("1 เมตร = 100 ซม.", "1 m = 100 cm"))),
        s("cat", "think", "2 เมตร 35 เซนติเมตร คือ 200 บวก 35 เท่ากับ 235 เซนติเมตร", "2 metres 35 centimetres is 200 plus 35, which is 235 centimetres.", big("200 + 35 = 235")),
        s("chick", "wow", "ถ้าบวกแล้วได้เกิน 100 เซนติเมตร ให้เปลี่ยนเป็นเมตร เช่น 120 เซนติเมตร คือ 1 เมตร 20 เซนติเมตร", "If adding gives more than 100 centimetres, change it to metres: 120 centimetres is 1 metre 20 centimetres.", big(b("120 ซม. = 1 เมตร 20 ซม.", "120 cm = 1 m 20 cm"))),
      ],
    },
    {
      n: 4, term: 1, color: "#3fa84a", icon: "⚖️", name: b("การวัดน้ำหนัก", "Measuring weight"),
      video: [
        s("cat", "happy", "มาชั่งแตงโมกัน เข็มชี้เลยเลข 2 ไป 3 ช่องเล็ก", "Let's weigh a watermelon. The needle is 3 small spaces past 2.", () => A.scale(2300, "🍉")),
        s("turtle", "think", "ช่องเล็ก 1 ช่องคือ 1 ขีด หรือ 100 กรัม แตงโมจึงหนัก 2 กิโลกรัม 3 ขีด", "One small space is 1 khit, or 100 grams. So it weighs 2 kilograms 3 khit.", () => A.scale(2300, "🍉")),
        s("chick", "wow", "จำให้แม่น 1 กิโลกรัม เท่ากับ 10 ขีด และเท่ากับ 1,000 กรัม", "Learn this: 1 kilogram is 10 khit, and that is 1,000 grams.", big(b("1 กก. = 10 ขีด<br>1 ขีด = 100 กรัม<br>1 กก. = 1,000 กรัม", "1 kg = 10 khit<br>1 khit = 100 g<br>1 kg = 1,000 g"))),
        s("cat", "think", "ฟักทองหนัก 26 ขีด สับปะรดหนัก 2 กิโลกรัม 5 ขีด อะไรหนักกว่า เปลี่ยนเป็นขีดก่อน 25 ขีด ฟักทองจึงหนักกว่า", "A pumpkin weighs 26 khit and a pineapple 2 kilograms 5 khit. Which is heavier? Change to khit: that is 25. The pumpkin is heavier!", () => A.balance("🎃", "🍍", -1)),
        s("turtle", "happy", "เวลาบวกหรือลบน้ำหนัก ให้กิโลกรัมอยู่กับกิโลกรัม ขีดอยู่กับขีด กรัมอยู่กับกรัม", "When you add or subtract weights, keep kilograms with kilograms, khit with khit, and grams with grams.", big(b("5 กก. 5 ขีด + 2 กก. 3 ขีด<br>= 7 กก. 8 ขีด", "5 kg 5 khit + 2 kg 3 khit<br>= 7 kg 8 khit"))),
      ],
    },
    {
      n: 5, term: 1, color: "#f2662e", icon: "✖️", name: b("การคูณ", "Multiplication"),
      video: [
        s("cat", "happy", "มีลูกชิ้น 4 ไม้ ไม้ละ 3 ลูก บวกกันได้ 3 + 3 + 3 + 3 เท่ากับ 12", "There are 4 sticks with 3 meatballs on each. 3 + 3 + 3 + 3 is 12.", () => A.groups(4, 3, "🍡")),
        s("chick", "wow", "เขียนสั้น ๆ ได้ว่า 4 คูณ 3 เท่ากับ 12 คือ 4 กลุ่มของ 3", "The short way is 4 times 3 equals 12. That means 4 groups of 3.", big("4 × 3 = 12")),
        s("turtle", "think", "สลับที่กันได้ 4 คูณ 6 เท่ากับ 6 คูณ 4 ลองหันมองทางแถวหรือทางหลักก็นับได้เท่ากัน", "You can swap them: 4 times 6 is the same as 6 times 4. Count by rows or by columns, it is the same.", () => A.array(4, 6, "🟠")),
        s("chick", "happy", "จำนวนใดคูณ 1 ได้เท่าเดิม จำนวนใดคูณ 0 ได้ 0 เสมอ", "Any number times 1 stays the same. Any number times 0 is always 0.", big("54 × 1 = 54<br>32 × 0 = 0")),
        s("cat", "think", "8 คูณ 47 ตั้งคูณเลย 8 คูณ 7 ได้ 56 เขียน 6 ทด 5", "For 8 times 47, use columns. 8 times 7 is 56. Write 6 and carry 5.", () => A.column([47, 8], "×", null, { 1: 5 })),
        s("turtle", "happy", "8 คูณ 4 สิบ ได้ 32 สิบ บวกที่ทดอีก 5 สิบ เป็น 37 สิบ คำตอบคือ 376", "8 times 4 tens is 32 tens, plus the carried 5 makes 37 tens. The answer is 376.", () => A.column([47, 8], "×", 376, { 1: 5 })),
      ],
    },
    {
      n: 6, term: 2, color: "#2b7fd9", icon: "➗", name: b("การหาร", "Division"),
      video: [
        s("cat", "happy", "มีสตรอว์เบอร์รี 12 ผล แบ่งใส่จาน จานละ 4 ผล ได้กี่จาน", "Here are 12 strawberries. Put 4 on each plate. How many plates?", () => A.pile(12, "🍓", 6)),
        s("chick", "wow", "ได้ 3 จานพอดี เขียนว่า 12 หาร 4 เท่ากับ 3", "Exactly 3 plates! We write 12 divided by 4 equals 3.", () => A.groups(3, 4, "🍓")),
        s("turtle", "think", "ใช้สูตรคูณช่วยได้ 56 หาร 8 คิดว่า 8 คูณอะไรได้ 56 ท่องแม่ 8 ได้ 8 คูณ 7 เท่ากับ 56", "Times tables help. For 56 divided by 8, ask: 8 times what is 56? 8 times 7!", big("8 × 7 = 56<br>56 ÷ 8 = 7")),
        s("cat", "think", "บางครั้งหารไม่ลงตัว 17 หาร 5 ได้ 3 กลุ่ม แล้วเหลือเศษ 2", "Sometimes it does not divide exactly. 17 divided by 5 makes 3 groups with 2 left over.", () => A.groups(3, 5, "🍪", 2)),
        s("chick", "happy", "เศษต้องน้อยกว่าตัวหารเสมอนะ ถ้าเศษมากกว่า แปลว่ายังแบ่งได้อีก", "The remainder must always be smaller than the number you divide by. If not, you can make another group!", big(b("17 ÷ 5 = 3 เศษ 2<br><small>2 &lt; 5 ✓</small>", "17 ÷ 5 = 3 remainder 2<br><small>2 &lt; 5 ✓</small>"))),
      ],
    },
    {
      n: 7, term: 2, color: "#7048c4", icon: "🕒", name: b("เวลา", "Time"),
      video: [
        s("turtle", "happy", "นาฬิกามีเข็มสั้นบอกชั่วโมง และเข็มยาวบอกนาที", "A clock has a short hand for the hour and a long hand for the minutes.", () => A.clock(9, 0)),
        s("cat", "think", "เข็มยาวชี้เลขไหน ให้นับทีละ 5 เข็มยาวชี้เลข 4 คือ 5 10 15 20 นาที", "Count in fives for the long hand. If it points at 4, that is 5, 10, 15, 20 minutes.", () => A.clock(8, 20)),
        s("chick", "wow", "ตอนกลางวันหลังเที่ยงนับต่อจาก 12 บ่าย 3 โมงคือ 15 นาฬิกา", "After noon, keep counting from 12. Three in the afternoon is 15 o'clock.", () => `<div class="pair">${A.clock(15, 0)}${A.digital(15, 0)}</div>`),
        s("turtle", "think", "เริ่มทำการบ้าน 17 นาฬิกา 10 นาที เสร็จ 17 นาฬิกา 35 นาที ใช้เวลากี่นาที 35 ลบ 10 ได้ 25 นาที", "Homework starts at 17:10 and ends at 17:35. How long is that? 35 minus 10 is 25 minutes.", () => `<div class="pair">${A.clock(17, 10)}${A.clock(17, 35)}</div>`),
        s("cat", "happy", "ปฏิทินบอกวัน 1 สัปดาห์มี 7 วัน 1 ปีมี 12 เดือน เดือนที่ลงท้ายว่า คม มี 31 วัน ลงท้ายว่า ยน มี 30 วัน", "A calendar shows the days. A week has 7 days and a year has 12 months. Thai month names ending in “khom” have 31 days, and “yon” have 30.", () => A.calendar(11, 2569, 2, 31, 23)),
      ],
    },
    {
      n: 8, term: 2, color: "#d93a3a", icon: "🫙", name: b("การวัดปริมาตร", "Measuring volume"),
      video: [
        s("cat", "happy", "อยากรู้ว่าขวดไหนมีน้ำมากกว่า ให้ตวงด้วยแก้วขนาดเดียวกัน", "Which bottle has more water? Measure both with the same size of glass.", () => A.cups(6, "🥛") + A.cups(4, "🥛")),
        s("turtle", "think", "น้ำมาก ๆ เราวัดเป็นลิตร โหลนี้น้ำถึงขีด 4 คือ 4 ลิตร", "We measure larger amounts in litres. The water in this jar reaches 4, so it is 4 litres.", () => A.jar(4, 6, "blue")),
        s("chick", "happy", "ของนิดเดียวใช้ช้อนชา มากขึ้นใช้ช้อนโต๊ะ มากกว่านั้นใช้ถ้วยตวง", "For tiny amounts use a teaspoon, for more a tablespoon, and for even more a measuring cup.", big(b("ช้อนชา &lt; ช้อนโต๊ะ &lt; ถ้วยตวง", "teaspoon &lt; tablespoon &lt; cup"))),
        s("cat", "wow", "ความจุคือใส่ได้มากที่สุดเท่าไรตอนเต็ม ส่วนปริมาตรคือของที่อยู่ข้างในตอนนี้", "Capacity is the most a jar can hold when it is full. Volume is what is inside right now.", () => `<div class="pair">${A.jar(2, 6, "orange")}${A.jar(6, 6, "orange")}</div>`),
        s("turtle", "happy", "น้ำ 3 ลิตรได้ครึ่งโหล เต็มโหลจึงจุ 3 บวก 3 เท่ากับ 6 ลิตร", "If 3 litres fill half the jar, the full jar holds 3 plus 3, which is 6 litres.", () => A.jar(3, 6, "red")),
      ],
    },
    {
      n: 9, term: 2, color: "#e09a00", icon: "🔷", name: b("รูปเรขาคณิต", "Shapes"),
      video: [
        s("chick", "happy", "กล่องของขวัญเป็นทรงสี่เหลี่ยมมุมฉาก ลูกบอลเป็นทรงกลม จับได้ มีความหนา", "A gift box is a cuboid and a ball is a sphere. You can hold them: they are solid.", () => `<div class="pair">${A.shape("cuboid", "#ffb51f")}${A.shape("ball", "#e8336d")}</div>`),
        s("cat", "think", "รูปแบน ๆ บนกระดาษที่มีด้านตรงทุกด้าน เรียกว่ารูปหลายเหลี่ยม นับด้านแล้วจะรู้ชื่อ", "Flat shapes with all straight sides are polygons. Count the sides and you know the name.", () => A.shapeRow([3, 4, 5, 6].map((k, i) => ({ k, c: A.COLORS[i] })), 74)),
        s("turtle", "wow", "นี่มี 8 ด้าน เรียกว่า รูปแปดเหลี่ยม", "This one has 8 sides. It is an octagon!", () => A.shape(8, "#7f56d9")),
        s("cat", "happy", "วงกลมกลมเท่ากันทุกทิศ ส่วนวงรียาวกว่าทางเดียว", "A circle is equally round every way. An oval is longer one way.", () => A.shapeRow([{ k: "circle", c: "#19a7b8" }, { k: "oval", c: "#f2762e" }], 90)),
        s("chick", "think", "แบบรูปซ้ำต้องหาชุดที่ซ้ำก่อน ดาว วงกลม สามเหลี่ยม แล้ววนใหม่ รูปต่อไปคือดาว", "For a repeating pattern, find the part that repeats: star, circle, triangle, then again. Next comes a star!", () => A.shapeRow([..."012012"].map((i) => [{ k: "star", c: "#ffb51f" }, { k: "circle", c: "#19a7b8" }, { k: 3, c: "#e8336d" }][i]).concat({ gap: true }), 50)),
      ],
    },
    {
      n: 10, term: 2, color: "#d11f8a", icon: "🧮", name: b("การบวก ลบ คูณ หารระคน", "Mixed operations"),
      video: [
        s("turtle", "happy", "ถ้าโจทย์มีวงเล็บ ให้ทำในวงเล็บก่อนเสมอ", "If a sum has brackets, always do the brackets first.", big("(10 × 2) ÷ 5 = □")),
        s("cat", "think", "10 คูณ 2 ได้ 20 แล้ว 20 หาร 5 ได้ 4", "10 times 2 is 20. Then 20 divided by 5 is 4.", big("(10 × 2) ÷ 5<br>= 20 ÷ 5<br>= 4")),
        s("chick", "wow", "ย้ายวงเล็บ คำตอบเปลี่ยน 18 หาร 2 แล้วคูณ 3 ได้ 27 แต่ 18 หารด้วย 2 คูณ 3 ได้ 3", "Move the brackets and the answer changes! 18 divided by 2, then times 3 is 27. But 18 divided by the bracket 2 times 3 is 3.", big("(18 ÷ 2) × 3 = 27<br>18 ÷ (2 × 3) = 3")),
        s("cat", "happy", "โจทย์ 2 ขั้นตอน ครูมีขนม 5 กล่อง กล่องละ 9 ชิ้น แจกไป 30 ชิ้น หาทั้งหมดก่อน 5 คูณ 9 ได้ 45", "A two-step story: a teacher has 5 boxes of 9 cakes and gives away 30. First find them all: 5 times 9 is 45.", () => A.groups(5, 9, "🧁")),
        s("turtle", "happy", "แล้วลบที่แจกไป 45 ลบ 30 เหลือ 15 ชิ้น", "Then take away the 30: 45 minus 30 leaves 15 cakes.", big("(5 × 9) − 30 = 15")),
      ],
    },
    {
      n: 11, term: 2, color: "#1f8a5b", icon: "📊", name: b("แผนภูมิรูปภาพ", "Picture graphs"),
      video: [
        s("cat", "happy", "แผนภูมิรูปภาพใช้รูปแทนจำนวน ต้องอ่านก่อนว่า 1 รูปแทนเท่าไร", "A picture graph uses pictures for numbers. First read what one picture stands for.", () => A.pictograph(b("ไอศกรีมที่ขายได้", "Ice creams sold"), [{ name: b("จันทร์", "Mon"), count: 3 }, { name: b("อังคาร", "Tue"), count: 5 }, { name: b("พุธ", "Wed"), count: 2 }], "🍨", 5, b("ถ้วย", "cups"))),
        s("chick", "think", "วันจันทร์มี 3 รูป รูปละ 5 ถ้วย จึงเป็น 3 คูณ 5 เท่ากับ 15 ถ้วย ไม่ใช่ 3 ถ้วยนะ", "Monday has 3 pictures of 5 cups each. So 3 times 5 is 15 cups, not 3 cups!", big("3 × 5 = 15")),
        s("turtle", "think", "วันอังคารมากกว่าวันพุธกี่ถ้วย ต่างกัน 3 รูป จึงต่างกัน 15 ถ้วย", "How many more on Tuesday than Wednesday? It is 3 pictures more, so 15 cups more.", big("25 − 10 = 15")),
        s("cat", "wow", "อยากแสดง 40 ถ้วย ต้องวาดกี่รูป 40 หาร 5 ได้ 8 รูป", "To show 40 cups, how many pictures? 40 divided by 5 is 8 pictures.", big("40 ÷ 5 = 8 🍨")),
      ],
    },
  ];
  MP.chapter = (n) => MP.chapters[n - 1];

  /** Page of an official IPST lesson video (Project 14) that goes with the book. */
  MP.ipstVideo = (ch, no) => { const book = ch <= 5 ? 1 : 2; return `https://proj14.ipst.ac.th/p2/p2-math-book-${book}/math-p2b${book}-${String(no).padStart(3, "0")}/`; };
})();
