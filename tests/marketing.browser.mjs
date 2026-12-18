// Run against a local production build. Do not submit the contact form.
import assert from "node:assert/strict";

const { chromium } = await import(process.env.MARKETING_PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch();
const baseURL = "http://127.0.0.1:3000";
const products = {
  "atlas-eip": "Atlas EIP",
  "lyra-ai": "LyraAI",
  "edusense-ai": "EduSense AI",
  "ai-customer-assistant": "AI Customer Assistant",
  pulse: "Pulse",
  "ai-knowledge-assistant": "AI Knowledge Assistant",
};
const times = [0, 4.81, 10.78, 16.78, 23.6, 36.36, 43.6, 48.38, 60.16, 66.65, 74.4];

async function checkFilm(page, launcher) {
  assert.equal(await page.locator("video").count(), 0);
  await launcher.click();
  const dialog = page.locator("dialog[open]");
  const video = dialog.locator("video");
  await page.waitForFunction(() => document.querySelector("video")?.readyState >= 2);
  assert.equal(await video.evaluate(v => v.duration), 80);
  for (const lang of ["en", "zh-Hant"]) {
    await dialog.locator("select").selectOption(lang);
    await page.waitForFunction(language => {
      const tracks = Array.from(document.querySelector("video").textTracks);
      return tracks.some(t => t.language === language && t.mode === "showing" && t.cues?.length === 26);
    }, lang);
  }
  const buttons = dialog.locator("ol button");
  assert.equal(await buttons.count(), times.length);
  for (const [index, start] of times.entries()) {
    await buttons.nth(index).click();
    await page.waitForFunction(() => !document.querySelector("video").seeking);
    assert.equal(await buttons.nth(index).getAttribute("aria-current"), "step");
    assert.ok(Math.abs(await video.evaluate(v => v.currentTime) - start) < 1);
  }
  await page.keyboard.press("Escape");
  await video.waitFor({ state: "detached" });
}

async function checkLocale(locale, width) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 850 }, reducedMotion: "reduce" });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on("pageerror", error => errors.push(error.message));
  const visit = async path => {
    const response = await page.goto("/" + locale + path, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200, path);
    assert.equal(await page.locator("h1").count(), 1, path);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, path);
  };
  await visit("");
  assert.equal(await page.locator("#products a[href*='/products/']").count(), 6);
  const examples = page.locator("#solutions");
  await examples.locator("button").last().click();
  await page.keyboard.press("ArrowRight");
  await checkFilm(page, examples.locator("button[aria-haspopup=dialog]"));
  await page.locator("[aria-controls=work-cards]").click();
  assert.equal(await page.locator("#work-cards article:visible").count(), 6);

  await visit("/products");
  for (const [slug, value] of Object.entries(products)) {
    await visit("/products/" + slug);
    const steps = page.locator(".pd-steps button");
    assert.equal(await steps.count(), 3);
    for (const step of await steps.all()) {
      await step.click();
      assert.equal(await step.getAttribute("aria-pressed"), "true");
    }
    await page.locator(".pd-screens summary").click();
    assert.equal(await page.locator("#faq summary").count(), 4);
    if (slug === "edusense-ai") await checkFilm(page, page.locator("button[aria-haspopup=dialog]"));
    await page.locator(".pd-fit a").click();
    await page.waitForURL(baseURL + "/" + locale + "/contact?p=" + slug);
    await page.waitForFunction(v => document.querySelector("form select")?.value === v, value);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }

  await visit("/about#education");
  await page.locator("#education").focus();
  await page.keyboard.press("End");
  await page.locator("#panel-operations summary").click();
  await visit("/stridebrain#demo");
  await page.locator(".demo-steps button").nth(2).click();
  await page.locator(".demo-quantities button").first().click();
  assert.match(await page.locator(".demo-comparison-result").innerText(), /4,000–4,300/);
  assert.match(await page.locator(".demo-price").innerText(), /6,800–7,400/);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(locale, width, "passed");
}

try {
  await checkLocale("en", 1440);
  await checkLocale("zh", 390);
} finally {
  await browser.close();
}
