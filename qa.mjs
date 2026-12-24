import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const url = "http://127.0.0.1:" + (process.env.PORT || 3201);
try {
  await Promise.all(
    [1440, 768, 465, 390, 320].map(async (width) => {
      const mobile = width < 768;
      const p = await b.newPage({
        viewport: { width, height: mobile ? 844 : 900 },
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: [320, 768].includes(width) ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(12000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const shot = async (name, fullPage = false) =>
        p.screenshot({ path: ".next-web/" + name + width + ".png", fullPage });
      await p.goto(url, { waitUntil: "networkidle" });
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter((i) => i.hasAttribute("src"))
            .map((i) => {
              i.loading = "eager";
              return i.decode();
            }),
        );
      });
      await p.waitForTimeout(650);
      await shot("home", true);
      console.log(
        width,
        await p.evaluate(() => [
          document.body.scrollWidth,
          document.body.scrollHeight,
        ]),
      );
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      if (mobile) {
        const c = await p.context().newCDPSession(p);
        const art = p.locator(".acantilado-art");
        await art.scrollIntoViewIfNeeded();
        const {
          x: left,
          y: top,
          width: artWidth,
          height: artHeight,
        } = await art.boundingBox();
        for (const [type, x] of [
          ["touchStart", Math.round(left + artWidth * 0.75)],
          ["touchMove", Math.round(left + artWidth * 0.35)],
          ["touchEnd", 0],
        ])
          await c.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: x ? [{ x, y: Math.round(top + artHeight * 0.5) }] : [],
          });
      } else await p.click("[aria-label=Siguiente]");
      await p.getByText("Casa del Lago", { exact: true }).first().waitFor();
      await p.waitForTimeout(940);
      await p.click(".plate");
      await p.waitForSelector("dialog.reader[open]");
      assert.equal(await p.innerText("dialog.reader h1"), "Casa del Lago");
      await p.waitForTimeout(970);
      await shot("story");
      await p.click("dialog.reader .following");
      await p.waitForSelector('dialog h1:text("Patio Oriente")');
      await p.waitForTimeout(890);
      await p.click("dialog.reader .back");
      await p.waitForSelector("dialog.reader", { state: "hidden" });
      if (mobile) {
        await p.click("header button");
        await p.waitForTimeout(370);
        await shot("menu");
        assert(
          await p
            .locator("nav")
            .evaluate(
              (el) =>
                Math.abs(el.getBoundingClientRect().right - innerWidth) < 1,
            ),
        );
      }
      await p.click('nav a[href="#servicios"]');
      await p.click("#servicios .row:nth-of-type(2) button");
      await p.waitForSelector("#servicios .row p");
      await p.waitForTimeout(400);
      assert.equal(await p.locator(".gallery button").count(), 4);
      await p.locator(".gallery button:last-child").scrollIntoViewIfNeeded();
      await p.waitForTimeout(500);
      const before = await p.evaluate(() => window.scrollY);
      await p
        .locator(".gallery button:last-child img")
        .evaluate((i) => i.decode());
      await p.click(".gallery button:last-child");
      await p.waitForSelector("dialog.reader[open]");
      await p.waitForTimeout(880);
      await p.keyboard.press("Escape");
      await p.waitForSelector("dialog.reader", { state: "hidden" });
      await p.waitForTimeout(850);
      assert(
        Math.abs((await p.evaluate(() => window.scrollY)) - before) < 5,
        "posición al volver",
      );
      await p.waitForSelector("dialog.reader", { state: "hidden" });
      await p.evaluate(() =>
        document
          .getElementById("proceso")
          .scrollIntoView({ behavior: "instant" }),
      );
      await p.waitForTimeout(360);
      for (const stage of [1, 2, 3, 0]) {
        const button = p.locator(".stages button").nth(stage);
        await button.click();
        await p.waitForFunction(
          (i) =>
            document
              .querySelectorAll(".stages button")
              [i].getAttribute("aria-pressed") === "true",
          stage,
        );
        await p.waitForTimeout(620);
        if (stage === 2) await shot("stage");
      }

      const board = p.locator(".board");
      assert.equal(await board.locator(".maquette, .grip").count(), 1);
      assert.equal(await board.locator(".maquette").count(), 0);
      const bounds = await board.boundingBox();
      const x = bounds.x + bounds.width * 0.42,
        y = bounds.y + bounds.height * 0.5;
      if (mobile) await p.touchscreen.tap(x, y);
      else await p.mouse.click(x, y);
      await p.waitForTimeout(550);
      const range = board.locator("input");
      assert(
        Math.abs(+(await range.inputValue()) - 58) < 2,
        "control directo " + width + " " + (await range.inputValue()),
      );
      await range.press("End");
      await p.waitForTimeout(500);
      assert.equal(await range.inputValue(), "100");
      const footer = p.locator("#contacto");
      await footer.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await p.waitForTimeout(900);
      assert.equal(
        await p
          .locator(".closing form")
          .evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
      assert(
        await p
          .locator(".evening img")
          .evaluateAll((images) => images.every((i) => i.naturalWidth > 0)),
      );
      await p.evaluate(() =>
        scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
      );
      await p.waitForTimeout(500);
      assert.equal(
        await p
          .locator(".evening img:last-child")
          .evaluate((el) => getComputedStyle(el).opacity),
        [320, 768].includes(width) ? "0" : "1",
      );
      assert(
        await p
          .locator(".closing form .cta")
          .evaluate(
            (el) =>
              el.getBoundingClientRect().width <= el.parentElement.clientWidth,
          ),
      );
      await p.click("form button");
      assert(await p.locator("form:invalid").count());
      await p.fill("[name=nombre]", "Demo");
      await p.fill("[name=correo]", "demo@example.com");
      await p.fill("textarea", "Demo");
      assert(await p.locator("form:valid").count());
      assert.equal(await p.locator(".socials a").count(), 4);
      assert.equal(
        await p.getAttribute(".credit a", "href"),
        "https://smartpro.cl/",
      );
      assert(
        await p.locator(".credit img").evaluate((el) => el.naturalWidth > 0),
      );
      await p.evaluate(() =>
        scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
      );
      await p.waitForTimeout(600);
      await shot("credit");
      await p.route("**/api/contacto", (route) => route.abort(), { times: 1 });
      await p.click("form button");
      await p.getByText(/No pudimos recibir/).waitFor();
      assert.equal(await p.locator(".receipt[open]").count(), 0);
      assert.equal(await p.inputValue("textarea"), "Demo");
      await p.click("form button");
      await p.waitForSelector(".receipt[open]");
      await p.waitForTimeout(850);
      await shot("receipt");
      assert.equal(await p.inputValue("textarea"), "");
      if (mobile) await p.click(".receipt .cta");
      else await p.keyboard.press("Escape");
      await p.waitForSelector(".receipt", { state: "hidden" });
      const slug = {
        1440: "bruma",
        768: "patio-oriente",
        390: "casa-del-lago",
        465: "casa-acantilado",
        320: "casa-acantilado",
      }[width];
      await p.goto(url + "/obras/" + slug, { waitUntil: "networkidle" });
      await p.waitForSelector(".story h1");
      await shot("route", true);
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      assert.deepEqual(errors, []);
      console.log("PASS", width, slug);
      await p.close();
    }),
  );
} finally {
  await b.close();
}
