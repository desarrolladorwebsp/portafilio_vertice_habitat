import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 465, 1280]) {
    const mobile = width < 768;
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 979 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: width === 1280 ? "reduce" : "no-preference",
    });
    await p.goto("http://127.0.0.1:3201/", { waitUntil: "networkidle" });
    const move = async (n) => {
      await p.evaluate(
        (n) =>
          scrollTo({
            top: document.getElementById("proceso").offsetTop + n,
            behavior: "instant",
          }),
        n,
      );
      await p.waitForTimeout(130);
    };
    const read = () =>
      p.evaluate(() => [
        scrollY,
        Number(document.querySelector(".board input").value),
        ...[".board", ".stages", ".stages button:last-of-type"].map((sel) =>
          Math.round(document.querySelector(sel).getBoundingClientRect().top),
        ),
      ]);
    if (width === 1440) {
      let initial;
      for (const y of [0, 165, 535, 815, 978]) {
        await move(y);
        const [scroll, percent, ...tops] = await read();
        initial ??= tops;
        assert.deepEqual(
          tops,
          initial,
          "Los controles del proceso se desplazaron",
        );
        console.log(width, scroll, percent, tops);
      }
    }
    await move(0);
    const rect = await p.locator(".board").boundingBox();
    const x = rect.x + rect.width * 0.18,
      y = rect.y + rect.height * 0.52;
    await p.mouse.click(x, y);
    await p.waitForTimeout(480);
    const first = await read();
    if (mobile) {
      const c = await p.context().newCDPSession(p);
      for (let i = 0; i <= 9; i++) {
        const type = !i ? "touchStart" : i === 9 ? "touchEnd" : "touchMove";
        await c.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: i === 9 ? [] : [{ x, y: y - i * 14 }],
        });
        await p.waitForTimeout(22);
      }
    } else await p.mouse.wheel(0, 40);
    await p.waitForTimeout(480);
    const last = await read();
    console.log(width, first, last);
    assert(last[0] > first[0], "Desplazamiento bloqueado");
    assert(Math.abs(first[1] - 82) < 2);
    assert(
      last[1] >= first[1] && last[1] - first[1] < 6,
      "Salto tras arrastrar",
    );

    await p.locator(".board input").blur();
    await p.keyboard.press("PageDown");
    await p.waitForTimeout(500);
    const keyboard = await read();
    assert(keyboard[0] > last[0], "PageDown bloqueado");
    console.log("PASS", width, keyboard);
    await p.close();
  }
} finally {
  await browser.close();
}
