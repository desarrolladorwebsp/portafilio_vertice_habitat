import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:" + (process.env.PORT || 3201);
try {
  await Promise.all(
    [465, 1440, 768, 390, 320].map(async (width) => {
      const mobile = width < 768;
      const p = await browser.newPage({
        viewport: { width, height: width === 465 ? 979 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(4500);
      const verify = async (id) => {
        await p.waitForFunction(
          (id) =>
            location.hash === "#" + id &&
            document.querySelector(".hero").dataset.landed === id,
          id,
        );
        await p.waitForTimeout(500);
        const [bottom, top] = await p.evaluate(
          (id) => [
            document.querySelector("header").getBoundingClientRect().bottom,
            document
              .querySelector(id === "proceso" ? ".board" : "#" + id)
              .getBoundingClientRect().top,
          ],
          id,
        );
        assert(
          bottom > 0 &&
            top >= bottom + 12 &&
            top <= bottom + (id === "proceso" && width >= 1000 ? 210 : 20),
          width + " " + id + " " + [bottom, top],
        );
        assert.equal(await p.locator("header.expanded").count(), 0);
      };
      const go = async (id) => {
        if (mobile && id !== "contacto") await p.click("header button");
        await p.click('header [href="#' + id + '"]');
        await verify(id);
      };
      await p.goto(base, { waitUntil: "networkidle" });
      for (const id of [
        "estudio",
        "proyectos",
        "servicios",
        "proceso",
        "contacto",
        "proyectos",
      ])
        await go(id);
      await p.click("header .brand");
      await p.waitForFunction(() => scrollY === 0);
      await p.click(".intro .cta");
      await verify("proyectos");
      await p.goto(base + "/obras/bruma", { waitUntil: "networkidle" });
      await p.click(".back");
      await verify("proyectos");
      await p.reload({ waitUntil: "networkidle" });
      await verify("proyectos");
      await p.close();
      console.log("PASS", width);
    }),
  );
} finally {
  await browser.close();
}
