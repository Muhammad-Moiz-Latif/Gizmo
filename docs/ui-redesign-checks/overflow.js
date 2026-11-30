const puppeteer = require("puppeteer-core");
const { spawn } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROFILE = "C:/Users/Moiz/AppData/Local/Temp/claude/cdc41d0eb3372442/d11af493-c479-436e-878f-352c5e3fcffa/scratchpad/e2e/profile9";
async function main() {
  const edge = spawn(
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + PROFILE, "--remote-debugging-port=9998", "about:blank"],
    { stdio: "ignore" }
  );
  await sleep(3500);
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9998" });
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 740 });
  await page.goto("http://localhost:5174/dashboard", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("li.bi-row").length > 0, { timeout: 60000 });
  await sleep(2000);
  const offenders = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 0.5 && r.width > 0 && getComputedStyle(el).position !== "fixed") {
        out.push(el.tagName + "." + String(el.className).slice(0, 60) + " right=" + Math.round(r.right));
      }
    }
    return out.slice(0, 12);
  });
  console.log(offenders.join("\n"));
  await browser.close();
  try {
    edge.kill();
  } catch (e) {}
}
main();
