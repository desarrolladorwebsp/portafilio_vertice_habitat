import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(
    [1440, 768, 390, 320].map(async (width) => {
      const mobile = width < 768;
      const p = await b.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(6500);
      await p.goto("http://127.0.0.1:3201", { waitUntil: "networkidle" });
      const shot = async (selector, name) => {
        const el = p.locator(selector).first();
        await el.evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        await p.waitForTimeout(200);
        await el.screenshot({ path: ".next-web/" + name + width + ".png" });
      };
      assert.equal(await p.locator(".questions summary").count(), 7);
      await p.locator(".questions summary").first().focus();
      await p.keyboard.press("Enter");
      assert(await p.locator(".questions details[open] p").isVisible());
      await shot(".guidance", "faq");
      await shot(".about", "about");
      await shot(".closing form", "form");
      await shot(".intent", "intent");
      await shot(".process", "steps");
      for (const [i, kind] of ["Residencial", "Interiorismo", ""].entries()) {
        const btn = p.locator("#servicios .row button").nth(i);
        if ((await btn.getAttribute("aria-expanded")) !== "true")
          await btn.click();
        await p.locator(".service-info a").last().click();
        assert.equal(await p.inputValue("select"), kind);
        assert((await p.inputValue("textarea")).length > 10);
      }
      for (const [i, kind] of ["Residencial", "Comercial"].entries()) {
        await p.locator(".intent a").nth(i).click();
        assert.equal(await p.inputValue("select"), kind);
      }
      await p.click(".guidance-copy a");
      assert.match(await p.inputValue("textarea"), /terreno/);
      await p.fill("textarea", "Tengo mi propio mensaje.");
      await p.locator(".intent a").first().click();
      assert.equal(await p.inputValue("textarea"), "Tengo mi propio mensaje.");
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      console.log("PASS", width);
    }),
  );
} finally {
  await b.close();
}
