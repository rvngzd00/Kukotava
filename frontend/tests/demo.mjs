// Test the built proposal without the Vite config, proxy or CMS.
import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
const server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 } });
try {
  const url = "http://127.0.0.1:" + server.httpServer.address().port;
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: "reduce",
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    const failures = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", e => failures.push(e.message));
    page.on("response", r => { if (r.status() >= 400) failures.push(r.url()); });
    await page.route("**/*", route => {
      const request = new URL(route.request().url());
      if (request.hostname === "www.google.com") return route.fulfill({ contentType: "text/html", body: "map" });
      if (request.origin !== url || request.pathname.startsWith("/api/")) {
        failures.push(request.href);
        return route.abort();
      }
      return route.continue();
    });

    await page.goto(url);
    await page.waitForSelector("#hero-product-name");
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    for (const stage of [".dessert-product-stage", ".beverage-vessel-stage"]) {
      const seen = new Set();
      for (let i = 0; i < 5; i++) {
        const actor = page.locator(stage + " [data-actor]");
        const id = await actor.getAttribute("data-actor");
        seen.add(id);
        if (stage === ".dessert-product-stage") await actor.locator("img").evaluate(n => n.decode());
        await page.locator(stage).press("ArrowRight");
        await page.waitForSelector(stage + ' [data-actor="' + id + '"]', { state: "detached" });
      }
      assert.equal(seen.size, 5);
    }
    assert.equal(await page.locator(".water-list dt").count(), 2);
    for (const lang of ["lv", "en", "ru"]) {
      await page.selectOption(".locale select", lang);
      await page.locator(".menu-toggle").click();
      assert.equal(await page.locator(".catalog-row").count(), 23);
      assert.equal(await page.locator(".catalog-filters button").count(), 8);
      assert.equal(await page.locator(".catalog-serve").count(), 5);
      await page.locator(".catalog-thumb").evaluateAll(nodes => Promise.all(nodes.map(n => {
        n.loading = "eager";
        return n.decode();
      })));
      await page.locator(".catalog-close").click();
    }
    await page.locator('a[href="#location"].visit-link').click();
    await page.reload();
    await page.waitForSelector('html[lang="ru"] iframe.map-frame');
    await page.locator("footer").scrollIntoViewIfNeeded();
    await page.evaluate(() => Promise.all([...document.images].map(n => { n.loading = "eager"; return n.decode(); })));
    assert.equal(await page.locator(".footer-social a").count(), 3);
    assert.equal(await page.locator(".fetch-error").count(), 0);
    assert.deepEqual(failures, []);
    console.log(width + "px: all 30 items, three languages, map frame and footer passed with no API calls");
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
