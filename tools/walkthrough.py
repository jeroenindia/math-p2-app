"""
walkthrough.py - uses the app like a child would, in a real browser:
sits tests, does practice sets, plays cartoons, switches language.
Needs:  pip install playwright, and Google Chrome.
Run:    python3 tools/walkthrough.py
"""
import asyncio
import functools
import http.server
import pathlib
import threading
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# A small web server: saved progress is more reliable over http than from file://.
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
APP = f"http://127.0.0.1:{server.server_port}/index.html"
errors = []


def check(ok, text):
    print("ok  " if ok else "FAIL", text)
    if not ok:
        errors.append(text)


async def open_app(browser, page_name, lang="th", width=390, height=844):
    page = await browser.new_page(viewport={"width": width, "height": height})
    page.on("pageerror", lambda e: errors.append(f"{page_name}: {e}"))
    await page.add_init_script(f"if(!localStorage['math-p2.v1'])localStorage['math-p2.v1']=JSON.stringify({{lang:'{lang}',sound:false}})")
    await page.goto(f"{APP}#{page_name}")
    return page


async def answer_choice(page, index):
    await page.click(f'[data-opt="{index}"]')


async def sit_test(browser, paper, seed, right):
    """Do a whole paper through the screen; right = how many choice questions to get right."""
    page = await open_app(browser, "tests")
    await page.click(f'[data-paper="{paper}"][data-seed="{seed}"]')
    await page.click("#startP")
    questions = await page.evaluate(f"MP.exam.build({{paper:'{paper}',seed:{seed},size:'full'}}).questions.map(q=>({{kind:q.kind,a:q.answer,n:q.options?.length,expr:q.expr?.text,ans:q.ans,unit:q.units?.findIndex(u=>u.th===q.unit.th)}}))")
    for i, q in enumerate(questions):
        if q["kind"] == "choice":
            await answer_choice(page, q["a"] if i < right else (q["a"] + 1) % q["n"])
        else:
            for ch in q["expr"].replace(" ", "").replace(",", ""):
                await page.click(f'[data-key="{ch}"]')
            await page.click('[data-w="ans"]')
            for ch in str(q["ans"]):
                await page.click(f'[data-key="{ch}"]')
            await page.click(f'[data-unit="{q["unit"]}"]')
        if i == 4:
            await page.click('[data-lang="en"]')  # change language in the middle
            check(await page.locator('[aria-pressed="true"][data-opt]').count() == 1, f"{paper}: answer is kept after changing language")
            await page.reload()  # close and reopen the app
            check(await page.locator(".sheet").count() == 1, f"{paper}: test continues after a reload")
        if i < len(questions) - 1:
            await page.click("#nq")
    await page.click("#send")
    await page.click("#popYes")
    await page.wait_for_selector("details.review")
    rec = await page.evaluate("MP.state.exams[0]")
    check(rec["score"] == right + 10 and rec["total"] == 30, f"{paper} paper {seed}: score {rec['score']}/30, expected {right + 10}")
    check(await page.locator("details.review .explain").count() == len(questions), f"{paper}: all {len(questions)} questions are explained")
    await page.close()


async def practise(browser):
    """Answer the first questions of every topic wrongly and rightly; both must explain."""
    page = await open_app(browser, "home")
    ids = await page.evaluate("MP.topics.map(t=>t.id)")
    missing = []
    for k, tid in enumerate(ids):
        await page.evaluate(f"MP.app.go('practice-{tid}')")
        await page.wait_for_selector(".quiz")
        # Press buttons from inside the page: a "new prize" pop-up may lie on top.
        result = await page.evaluate("""(k) => {
          const $ = (x) => document.querySelector(x), all = (x) => [...document.querySelectorAll(x)], bad = [];
          for (let i = 0; i < 10; i++) {
            if ($('[data-opt]')) $('[data-opt]').click();
            else if ($('[data-take]')) { while ($('[data-take]:enabled')) $('[data-take]:enabled').click(); }
            else { for (let f = 0; f < all('[data-field]').length; f++) { all('[data-field]')[f].click(); $('[data-key="4"]').click(); } $('#okBtn').click(); }
            if (!$('.explain li') || !$('.ans')) bad.push('question ' + i + ': no explanation');
            if ((k + i) % 7 === 0) $('[data-lang]:not([aria-pressed=true])').click();
            const wide = document.documentElement.scrollWidth - innerWidth;
            if (wide > 0) bad.push('question ' + i + ': page too wide by ' + wide);
            $('#nextBtn').click();
          }
          return bad;
        }""", k)
        missing += [f"{tid} {r}" for r in result]
        if await page.locator(".quiz.end").count() == 0:
            errors.append(f"{tid}: no end screen")
        await page.wait_for_timeout(20)
        await page.keyboard.press("Escape")
    check(not missing, f"practice: an explanation after every answer in {len(ids)} topics {missing[:5]}")
    await page.close()


async def cartoons(browser):
    for lang in ("th", "en"):
        page = await open_app(browser, "home", lang)
        for ch in range(1, 12):
            await page.evaluate(f"MP.app.go('video-{ch}')")
            await page.wait_for_selector(".stage")
            for s in range(await page.locator("[data-s]").count()):
                await page.locator("[data-s]").nth(s).click()
                cut = await page.evaluate("(()=>{const a=document.querySelector('.scene-art');return a.scrollWidth-a.clientWidth>2||a.scrollHeight-a.clientHeight>2||document.documentElement.scrollWidth>innerWidth})()")
                if cut:
                    errors.append(f"cartoon {ch} scene {s + 1} ({lang}) does not fit")
        await page.close()
    check(True, "cartoons: every scene opened in both languages")


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        await sit_test(browser, "mid", 1, 20)
        await sit_test(browser, "end", 2, 13)
        await cartoons(browser)
        await practise(browser)
        await browser.close()
    print("\n".join(["", *errors]) if errors else "\nEverything works")
    raise SystemExit(bool(errors))


asyncio.run(main())
