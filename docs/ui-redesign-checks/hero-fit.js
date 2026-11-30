const puppeteer = require("puppeteer-core");
const { spawn } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROFILE = "C:/Users/Moiz/AppData/Local/Temp/claude/cdc41d0eb3372442/d11af493-c479-436e-878f-352c5e3fcffa/scratchpad/e2e/profile8";

const SIZES = [
  [1920, 1080], [1536, 864], [1440, 900], [1366, 768], [1280, 720], [1280, 1024],
  [1024, 768], [820, 1100], [768, 1024], [390, 844], [375, 667], [360, 740],
];

async function main() {
  const edge = spawn(
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + PROFILE, "--remote-debugging-port=9999", "about:blank"],
    { stdio: "ignore" }
  );
  await sleep(3500);
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9999" });
  let bad = 0;
  for (const [w, h] of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h });
    await page.goto("http://localhost:5174/dashboard", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelectorAll("li.bi-row").length > 0, { timeout: 60000 });
    await sleep(2200);
    const m = await page.evaluate(() => {
      const hero = document.querySelector("section.bi-hero").getBoundingClientRect();
      const rows = [...document.querySelectorAll("li.bi-row")].map((r) => r.getBoundingClientRect());
      const lastBottom = Math.max(...rows.map((r) => r.bottom));
      const names = [...document.querySelectorAll(".bi-name")];
      const clipped = names.filter((n) => {
        const btn = n.closest("button").getBoundingClientRect();
        const count = n.parentElement.querySelector(".bi-count").getBoundingClientRect();
        return n.getBoundingClientRect().right > count.left - 4;
      }).length;
      const fs = parseFloat(getComputedStyle(names[0]).fontSize);
      return { heroH: Math.round(hero.height), innerH: window.innerHeight, lastBottom: Math.round(lastBottom), clipped, fs: Math.round(fs), scrollW: document.documentElement.scrollWidth - window.innerWidth };
    });
    const fits = m.heroH <= m.innerH + 1 && m.lastBottom <= m.innerH && m.clipped === 0 && m.scrollW <= 0;
    if (!fits) bad++;
    console.log(fits ? "PASS" : "FAIL", `${w}x${h}`, JSON.stringify(m));
    await page.close();
  }
  await browser.close();
  try {
    edge.kill();
  } catch (e) {}
  console.log(bad ? `\n${bad} sizes do not fit` : "\nevery size fits one screen");
}
main();
