import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
const base = "http://127.0.0.1:" + (process.env.PORT || 3201);
const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [449, 979],
  [667, 375],
  [768, 1024],
];
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    await page.goto(base, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => {
      const box = (selector) =>
        document.querySelector(selector).getBoundingClientRect();
      const overlaps = (a, b) =>
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top;
      const artwork = box(".acantilado-art");
      return {
        width: document.documentElement.scrollWidth,
        overlap:
          overlaps(box(".intro"), artwork) ||
          overlaps(box(".controls"), artwork),
        artTop: artwork.top,
        shortLandscape: matchMedia(
          "(orientation: landscape) and (max-height: 500px)",
        ).matches,
        emailInput: document.querySelector('[name="correo"]').inputMode,
        targetSizes: [
          ...document.querySelectorAll(
            "header .brand, header .outlineBtn, .intro .cta, .indices button, .controls button, .closing input, .closing select, .closing textarea",
          ),
        ].map((node) => {
          const rect = node.getBoundingClientRect();
          return Math.min(rect.width, rect.height);
        }),
      };
    });
    assert.equal(layout.width, width, "Desbordamiento horizontal");
    assert.equal(layout.overlap, false, "La portada cruza controles o texto");
    if (layout.shortLandscape)
      assert(
        layout.artTop < height,
        "La casa debe aparecer en el primer encuadre horizontal",
      );
    assert.equal(layout.emailInput, "email");
    assert(
      layout.targetSizes.every((size) => size >= 43.9),
      "Área táctil insuficiente",
    );
    if (width < 768) {
      const menu = page.getByRole("button", { name: "Abrir menú" });
      await menu.click();
      assert(
        await page.getByRole("button", { name: "Cerrar menú" }).isVisible(),
      );
      await page.keyboard.press("Escape");
      await menu.waitFor();
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
    }
    console.log("PASS", width, height);
    await page.close();
  }
} finally {
  await browser.close();
}
