const puppeteer = require("puppeteer-core");
const { spawn } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = "http://localhost:5174";
const PROFILE = "C:/Users/Moiz/AppData/Local/Temp/claude/cdc41d0eb3372442/d11af493-c479-436e-878f-352c5e3fcffa/scratchpad/e2e/profile10";
let fails = 0;
const ok = (c, m) => {
  console.log(c ? "PASS" : "FAIL", m);
  if (!c) fails++;
};

async function open(browser, path, w, h) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errs.push("console: " + m.text().slice(0, 150));
  });
  await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("li.bi-row").length > 0, { timeout: 60000 });
  await sleep(2200);
  return { page, errs };
}

const names = (page) => page.$$eval("li.bi-row .bi-name", (els) => els.map((e) => e.textContent.trim()));
const trigger = async (page, i) => (await page.$$("li.bi-row"))[i].$("button[data-trigger]");

async function main() {
  const edge = spawn(
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + PROFILE, "--remote-debugging-port=9779", "about:blank"],
    { stdio: "ignore" }
  );
  await sleep(3500);
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9779" });

  // ---------------------------------------------------------------- desktop
  let { page, errs } = await open(browser, "/dashboard", 1440, 900);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("li.bi-row").length > 0, { timeout: 60000 });
  await sleep(2000);

  const heroH = await page.$eval("section.bi-hero", (e) => Math.round(e.getBoundingClientRect().height));
  ok(heroH === 900, `hero is exactly one screen tall (${heroH}px of 900), navbar included`);
  const lastBottom = await page.$$eval("li.bi-row", (els) => Math.max(...els.map((e) => Math.round(e.getBoundingClientRect().bottom))));
  ok(lastBottom <= 900, `all 13 bars are inside the first screen (lowest edge ${lastBottom}px)`);
  const colX = await page.$$eval("li.bi-row", (els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().left)))]);
  ok(colX.length === 2, `bars sit in two columns (left edges ${colX.join(", ")})`);

  const rows = await names(page);
  ok(rows.length === 13 && rows[0] === "Apple" && rows[1] === "Samsung", `13 brands, deepest stock first: ${rows.slice(0, 4).join(", ")}...`);
  const header = await page.$eval("[aria-live]", (e) => e.textContent.replace(/\s+/g, " ").trim());
  ok(/20 devices/.test(header) && /13 brands/.test(header), `header reads "${header}"`);

  await page.keyboard.press("/");
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.type);
  ok(focused === "search", `"/" focuses the search field (${focused})`);
  await page.keyboard.type("apple");
  await sleep(700);
  let n = await page.$$eval("li.bi-row", (e) => e.length);
  ok(n === 1, `search "apple" leaves ${n} bar`);
  await page.click('button[aria-label="Clear search"]');
  await page.keyboard.type("ipad");
  await sleep(700);
  const ipad = await page.$$eval("li.bi-row", (els) => els.map((e) => e.querySelector(".bi-name").textContent.trim() + ":" + e.querySelector(".bi-count").textContent.trim()));
  ok(ipad.length === 1 && ipad[0] === "Apple:01", `search "ipad" narrows to ${JSON.stringify(ipad)}`);
  const slim = await page.$eval("li.bi-row", (e) => Math.round(e.getBoundingClientRect().height));
  ok(slim < 110, `a filtered bar keeps its normal height (${slim}px), it does not stretch`);
  await page.click('button[aria-label="Clear search"]');
  await page.keyboard.type("zzzz");
  await sleep(700);
  const none = await page.$eval("[role=status]", (e) => e.textContent).catch(() => "");
  ok(/Nothing on the shelf matches/.test(none), "no-match message appears");
  await page.keyboard.press("Escape");
  await sleep(500);
  n = await page.$$eval("li.bi-row", (e) => e.length);
  ok(n === 13, `Escape clears the search (back to ${n} bars)`);

  // hover: dims the others, fan sits at the right, beside the +
  const row0 = (await page.$$("li.bi-row"))[0];
  const box = await row0.boundingBox();
  await page.mouse.move(box.x + 140, box.y + box.height / 2);
  await sleep(1000);
  const fanInfo = await page.evaluate(() => {
    const row = document.querySelector("li.bi-row");
    const rr = row.getBoundingClientRect();
    const cards = [...row.querySelectorAll(".bi-fan-card")].map((c) => c.getBoundingClientRect());
    const plus = row.querySelector(".bi-plus").getBoundingClientRect();
    const name = row.querySelector(".bi-name").getBoundingClientRect();
    const op = [...row.querySelectorAll(".bi-fan-card")].map((c) => getComputedStyle(c).opacity);
    const dimmed = getComputedStyle(document.querySelectorAll("li.bi-row")[2].querySelector(".bi-name")).color;
    return {
      count: cards.length,
      visible: op.every((o) => o === "1"),
      nearPlus: Math.min(...cards.map((c) => plus.left - c.right)) < 80 && Math.min(...cards.map((c) => plus.left - c.right)) > -20,
      clearOfName: Math.min(...cards.map((c) => c.left)) > name.right,
      dimmed,
    };
  });
  ok(fanInfo.count === 4 && fanInfo.visible, `hover fans ${fanInfo.count} photos in`);
  ok(fanInfo.nearPlus, "the fan sits beside the + at the bar's right end");
  ok(fanInfo.clearOfName, "the fan does not cover the brand name");
  ok(/rgba?\(10, 10, 10, 0\.1/.test(fanInfo.dimmed) || /0\.18/.test(fanInfo.dimmed), `other bars dim (${fanInfo.dimmed})`);
  await page.mouse.move(5, 5);

  // open a shelf IN PLACE
  await (await trigger(page, 0)).click();
  await sleep(800);
  const shelfInfo = await page.evaluate(() => {
    const shelf = document.querySelector("section.bi-shelf");
    const hero = document.querySelector("section.bi-hero").getBoundingClientRect();
    return {
      has: !!shelf,
      label: shelf && shelf.getAttribute("aria-label"),
      cards: shelf ? shelf.querySelectorAll("ul > li").length : 0,
      barsHidden: getComputedStyle(document.querySelector("ul.bi-grid").parentElement).display === "none",
      heroH: Math.round(hero.height),
      shelfBottom: shelf ? Math.round(shelf.getBoundingClientRect().bottom) : 0,
      focus: document.activeElement && document.activeElement.textContent.trim(),
    };
  });
  ok(shelfInfo.has && shelfInfo.label === "Apple devices" && shelfInfo.cards === 5, `clicking Apple opens its shelf in place (${shelfInfo.cards} devices)`);
  ok(shelfInfo.barsHidden, "the bars give way to the shelf");
  ok(shelfInfo.heroH === 900 && shelfInfo.shelfBottom <= 900, `the hero does not grow when a shelf is open (hero ${shelfInfo.heroH}px, shelf ends ${shelfInfo.shelfBottom}px)`);
  ok(/All brands/.test(shelfInfo.focus), `focus moves into the shelf (${shelfInfo.focus})`);

  const add = (await page.$$("section.bi-shelf ul > li button"))[0];
  await add.click();
  await sleep(700);
  const label = await page.evaluate((el) => el.textContent.trim(), add);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("Cart") || "[]"));
  ok(/In bag/.test(label) && stored.length === 1, `Add to bag -> "${label}", saved ${stored.length} item`);
  await add.click();
  await sleep(500);
  const label2 = await page.evaluate((el) => el.textContent.trim(), add);
  ok(/In bag · 2/.test(label2), `second click increments: "${label2}"`);

  await page.keyboard.press("Escape");
  await sleep(500);
  const back = await page.evaluate(() => ({
    shelf: !!document.querySelector("section.bi-shelf"),
    focus: document.activeElement && document.activeElement.textContent.trim().slice(0, 12),
  }));
  ok(!back.shelf && /Apple/.test(back.focus), `Escape returns to the bars and focus lands back on Apple (${back.focus})`);
  await (await trigger(page, 1)).click();
  await sleep(600);
  await page.click("section.bi-shelf button");
  await sleep(500);
  const back2 = await page.evaluate(() => !document.querySelector("section.bi-shelf") && /Samsung/.test(document.activeElement.textContent));
  ok(back2, 'the "All brands" button returns to the bars');
  await (await trigger(page, 0)).focus();
  await page.keyboard.press("ArrowDown");
  const afterArrow = await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 7));
  ok(/Samsung/.test(afterArrow), `ArrowDown moves focus to the next brand (${afterArrow})`);

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("li.bi-row").length > 0, { timeout: 60000 });
  await sleep(2000);
  await (await trigger(page, 0)).click();
  await sleep(700);
  const label3 = await page.evaluate(() => document.querySelector("section.bi-shelf ul > li button").textContent.trim());
  ok(/In bag · 2/.test(label3), `after reload the shelf still shows "${label3}"`);
  await page.keyboard.press("Escape");

  // lower sections
  const tileHref = await page.$$eval('a[href*="/Category/"]', (a) => a.map((x) => x.getAttribute("href")));
  ok(tileHref.some((h) => /\/dashboard\/Category\/[0-9a-f-]{36}$/.test(h)), "category tiles link to a category");
  const dealBtn = await page.$$eval("section.on-dark button", (b) => b.map((x) => x.textContent.trim()));
  ok(dealBtn.some((t) => /Add to bag|In bag/.test(t)), `Deal of the day has its buy action (${dealBtn[0]})`);
  const timer = await page.$eval('[role="timer"]', (e) => e.textContent.replace(/\s+/g, " ").trim());
  ok(timer.length > 10, `countdown renders: ${timer}`);
  const dealName = await page.$eval("section.on-dark h3", (e) => e.textContent.trim());
  const editNames = await page.$$eval("article h3", (e) => e.map((x) => x.textContent.trim()));
  ok(!editNames.includes(dealName), `the Edit does not repeat the deal device ("${dealName}" vs "${editNames[0]}")`);
  const showBtns = await page.$$('button[aria-label^="Show "]');
  ok(showBtns.length === 4, `edit accordion shows 4 closed panels (${showBtns.length})`);
  await showBtns[1].click();
  await sleep(900);
  const openName = await page.$eval("article h3", (e) => e.textContent.trim()).catch(() => "?");
  ok(openName !== editNames[0], `clicking a closed panel opens it (now "${openName}")`);
  const shopHref = await page.$eval('footer a[aria-label="Shop the collection"]', (a) => a.getAttribute("href"));
  ok(shopHref === "/dashboard/Category/all", `footer CTA links to ${shopHref}`);
  const accent = await page.evaluate(() => getComputedStyle(document.querySelector("section.bi-hero a[href$='/Category/all']")).backgroundColor);
  ok(accent === "rgb(240, 74, 18)", `primary action wears the signal orange (${accent})`);
  ok(errs.length === 0, `no console/page errors on desktop (${errs.length}${errs[0] ? ": " + errs[0] : ""})`);
  await page.close();

  // ------------------------------------------------------------ signed-in links
  ({ page, errs } = await open(browser, "/dashboard/some-user-id", 1440, 900));
  const hrefs = await page.$$eval("a", (a) => a.map((x) => x.getAttribute("href")));
  ok(hrefs.some((h) => h === "/dashboard/some-user-id/Category/all"), "signed-in routes carry the user id in links");
  await page.close();

  // ----------------------------------------------------------------- tablet + phones
  for (const [w, h] of [[820, 1100], [390, 844], [375, 667]]) {
    ({ page, errs } = await open(browser, "/dashboard", w, h));
    const m = await page.evaluate(() => ({
      hero: Math.round(document.querySelector("section.bi-hero").getBoundingClientRect().height),
      inner: window.innerHeight,
      over: document.documentElement.scrollWidth - window.innerWidth,
      last: Math.max(...[...document.querySelectorAll("li.bi-row")].map((e) => Math.round(e.getBoundingClientRect().bottom))),
    }));
    ok(m.hero === m.inner && m.last <= m.inner && m.over <= 0, `${w}x${h}: one-screen hero, no sideways overflow (hero ${m.hero}, lowest bar ${m.last})`);
    await (await trigger(page, 0)).click();
    await sleep(800);
    const cards = await page.$$eval("section.bi-shelf ul > li", (els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    ok(cards.length === 5 && cards.every((x) => x > 100), `${w}x${h}: shelf cards are usable (${cards.join(",")})`);
    ok(errs.length === 0, `${w}x${h}: no console/page errors (${errs.length})`);
    await page.close();
  }

  await browser.close();
  try {
    edge.kill();
  } catch (e) {}
  console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => {
  console.error("SCRIPT ERROR", e);
  process.exit(2);
});
