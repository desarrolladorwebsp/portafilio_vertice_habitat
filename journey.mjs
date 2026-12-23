import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:3201";
try {
  await Promise.all(
    [1440, 390].map(async (width) => {
      const mobile = width < 768;
      const p = await browser.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      p.setDefaultTimeout(9000);
      p.on("pageerror", (e) => console.error(e));
      await p.goto(base, { waitUntil: "networkidle" });
      if (!mobile) {
        await p.mouse.move(995, 340);
        await p.mouse.down();
        await p.mouse.move(800, 340);
        await p.mouse.up();
        await p.waitForSelector('.plate:has-text("Casa del Lago")');
      } else {
        await p.click("header button");
        await p.keyboard.press("Escape");
        await p.waitForSelector("nav.shown", { state: "hidden" });
      }
      await p.click(".indices button:last-child");
      await p.keyboard.press("ArrowRight");
      await p.waitForSelector('.plate:has-text("Casa Acantilado")');
      await p.click(".intro .cta");
      await p.waitForSelector('nav a[href="#proyectos"][aria-current]', {
        state: "attached",
      });
      await p.waitForTimeout(850);
      await p.click(".gallery button:first-child");
      await p.waitForTimeout(800);
      await p.click(".reader .zoom");
      await p.keyboard.press("ArrowRight");
      await p.waitForSelector(
        '.viewer[open] img[alt="Interior de Casa del Lago"]',
      );
      await p.waitForTimeout(600);
      await p.screenshot({ path: ".next-web/viewer" + width + ".png" });
      if (mobile) {
        const c = await p.context().newCDPSession(p);
        for (const [type, x] of [
          ["touchStart", 290],
          ["touchMove", 130],
          ["touchEnd", 0],
        ])
          await c.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: x ? [{ x, y: 420 }] : [],
          });
        await p.waitForSelector('.viewer[open] img[alt="Madera carbonizada"]');
      }
      await p.keyboard.press("Escape");
      await p.click(".story-actions a:first-child");
      await p.waitForSelector('.reader h1:text("Casa Acantilado")');
      await p.waitForTimeout(850);
      await p.click(".story-actions .cta");
      await p.waitForFunction(
        () =>
          location.hash === "#contacto" &&
          document.querySelector(".hero").dataset.landed === "contacto",
      );
      assert.match(await p.inputValue("textarea"), /Casa Acantilado/);
      assert.equal(await p.inputValue("select"), "Residencial");
      await p.fill("textarea", "Mi consulta");
      await p.evaluate(() => document.querySelector(".service-info a").click());
      assert.equal(await p.inputValue("textarea"), "Mi consulta");
      await p.goto(base + "/obras/bruma", { waitUntil: "networkidle" });
      await p.click(".story-actions .cta");
      await p.waitForFunction(() =>
        document.querySelector("textarea")?.value.includes("Bruma"),
      );
      assert.equal(await p.inputValue("select"), "Restaurante");
      console.log("PASS", width);
    }),
  );
} finally {
  await browser.close();
}
