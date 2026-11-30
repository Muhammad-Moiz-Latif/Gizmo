// usage: node snap.js <path> <out.png> [WxH] [steps...]
// steps: hover:N click:N wait:ms scroll:Y type:text full
const puppeteer = require("puppeteer-core");
const { spawn } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROFILE = "C:/Users/Moiz/AppData/Local/Temp/claude/cdc41d0eb3372442/d11af493-c479-436e-878f-352c5e3fcffa/scratchpad/e2e/profile5";

async function main() {
  const [path, out, size = "1440x900", ...steps] = process.argv.slice(2);
  const [w, h] = size.split("x").map(Number);
  const edge = spawn(
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + PROFILE, "--remote-debugging-port=9666", "about:blank"],
    { stdio: "ignore" }
  );
  await sleep(3500);
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9666" });
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errs.push("console: " + m.text().slice(0, 140));
  });
  await page.goto("http://localhost:5174" + path, { waitUntil: "domcontentloaded" });
  await page
    .waitForFunction(() => !document.querySelector('[aria-busy="true"]') && document.querySelectorAll("img").length > 0, { timeout: 60000 })
    .catch(() => {});
  await sleep(2500);
  let full = false;
  for (const s of steps) {
    const idx = s.indexOf(":");
    const k = idx < 0 ? s : s.slice(0, idx);
    const v = idx < 0 ? "" : s.slice(idx + 1);
    if (k === "wait") await sleep(Number(v));
    else if (k === "hover") {
      const rows = await page.$$("li.bi-row");
      const b = await rows[Number(v)].$("button[data-trigger]");
      const box = await b.boundingBox();
      await page.mouse.move(box.x + 120, box.y + box.height / 2);
      await sleep(900);
    } else if (k === "click") {
      const rows = await page.$$("li.bi-row");
      const b = await rows[Number(v)].$("button[data-trigger]");
      await b.click();
      await sleep(900);
    } else if (k === "scroll") {
      await page.evaluate((y) => window.scrollTo(0, y), Number(v));
      await sleep(900);
    } else if (k === "loadall") {
      // Scroll the whole page so every lazy image is requested, then wait until all have settled.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 450) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 140));
        }
        const start = Date.now();
        while (Date.now() - start < 25000) {
          const pending = [...document.images].filter((i) => !i.complete);
          if (pending.length === 0) break;
          await new Promise((r) => setTimeout(r, 200));
        }
        window.scrollTo(0, 0);
      });
      await sleep(900);
      const stats = await page.evaluate(() => ({
        total: document.images.length,
        loaded: [...document.images].filter((i) => i.complete && i.naturalWidth > 0).length,
        broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
      }));
      console.log("images:", JSON.stringify(stats));
    } else if (k === "shot") {
      await page.screenshot({ path: v });
    } else if (k === "type") {
      await page.type('input[type="search"]', v);
      await sleep(700);
    } else if (k === "full") full = true;
  }
  await page.screenshot({ path: out, fullPage: full });
  console.log("saved", out, errs.length ? "ERRORS: " + errs.join(" | ") : "no errors");
  await browser.close();
  try {
    edge.kill();
  } catch (e) {}
}
main().catch((e) => {
  console.error("ERR", e.message);
  process.exit(1);
});
