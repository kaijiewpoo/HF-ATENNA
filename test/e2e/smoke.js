/* Browser smoke test: serves the repo statically, opens every antenna type and checks for console errors,
   key outputs, the share-link round trip, popups and an exercise. Run: npm run e2e (needs the playwright package). */
const http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "../..");
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let p = path.join(root, decodeURIComponent(q.url.split("?")[0].split("#")[0]));
  if (p.endsWith(path.sep)) p += "index.html";
  fs.readFile(p, (e, d) => {
    if (e) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { "Content-Type": mime[path.extname(p)] || "application/octet-stream" });
    r.end(d);
  });
});

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/index.html`;
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto(url);
  await p.waitForTimeout(1200);

  const all = await p.$$eval(".typebar [data-t]", els => els.map(e => e.dataset.t));
  assert.strictEqual(all.length, 16, "sixteen antenna types");
  for (const t of all) {
    await p.click(`.typebar [data-t="${t}"]`);
    await p.waitForTimeout(250);
    const main = (await p.textContent("#main")).trim();
    assert.ok(/\d/.test(main) && !/NaN|undefined/.test(main), `${t}: main ${main}`);
    const body = await p.textContent("body");
    assert.ok(!/NaN|undefined/.test(body), `${t}: NaN/undefined in page text`);
    assert.ok((await p.$$("#polEl path")).length > 2, `${t}: elevation plot`);
    assert.ok((await p.$$("#skyChart polyline")).length >= 1, `${t}: 2D skywave plot`);
    assert.ok((await p.textContent("#mufOut")).length > 10, `${t}: MUF readout`);
    assert.ok((await p.$$("#smDyn line")).length > 20, `${t}: smith curve`);
  }

  /* compare overlay snapshot */
  await p.click("#cmpSnap");
  assert.ok(await p.isVisible("#cmpBar"), "compare bar visible after snapshot");
  await p.click("#cmpClear");
  assert.ok(await p.isHidden("#cmpBar"), "compare bar hidden after clear");

  /* dark mode toggle */
  await p.click("#themeBtn");
  assert.strictEqual(await p.evaluate(() => document.documentElement.dataset.theme), "dark");
  await p.click("#themeBtn");
  assert.strictEqual(await p.evaluate(() => document.documentElement.dataset.theme), "light");

  /* multiband SWR overview visible for multiband types */
  await p.click('.typebar [data-t="ocfdipole"]');
  await p.waitForTimeout(200);
  assert.ok(await p.isVisible("#mbBox"), "multiband SWR box visible for OCF dipole");
  assert.strictEqual((await p.$$("#mbGrid .mbitem")).length, 8, "eight HF bands in multiband summary");
  assert.ok(await p.isVisible("#importJson") && await p.isVisible("#savePatPng") && await p.isVisible("#saveSwrPng"), "import/export buttons visible");
  assert.ok((await p.textContent("#rfExpMeta")).includes("ม."), "RF exposure safe distance rendered");
  await p.fill("#rotSl", "45");
  await p.dispatchEvent("#rotSl", "input");
  assert.ok((await p.textContent("#rotv")).includes("45°"), "azimuth rotation updates compass");

  /* share link round trip (including ground & ionosphere settings) */
  await p.click('.typebar [data-t="doublet"]');
  await p.fill("#f", "14.2");
  await p.selectOption("#ground", "salt");
  await p.selectOption("#ionoLayer", "110");
  await p.selectOption("#mufTime", "night");
  await p.waitForTimeout(250);
  const href = await p.evaluate(() => location.href);
  const p2 = await b.newPage();
  await p2.goto(href);
  await p2.waitForTimeout(800);
  assert.strictEqual(await p2.inputValue("#f"), "14.2");
  assert.strictEqual(await p2.inputValue("#ground"), "salt");
  assert.strictEqual(await p2.inputValue("#ionoLayer"), "110");
  assert.strictEqual(await p2.inputValue("#mufTime"), "night");
  assert.strictEqual(await p2.$eval(".typebar [aria-pressed=true]", e => e.dataset.t), "doublet");
  await p2.close();

  /* popups */
  await p.click("button.ib[data-help=swr]");
  assert.ok(await p.$eval("#help", d => d.open));
  assert.ok((await p.textContent("#helpTitle")).length > 2);
  await p.keyboard.press("Escape");

  /* exercise */
  await p.selectOption("#exSel", "0");
  await p.click("#exSet");
  await p.click("#exCheck");
  assert.ok(!(await p.getAttribute("#exOut", "class")).includes("ok"), "exercise 1 should not pass at the start");
  await p.fill("#h", "15");
  await p.dispatchEvent("#h", "input");
  await p.waitForTimeout(250);
  await p.click("#exCheck");
  assert.ok((await p.getAttribute("#exOut", "class")).includes("ok"), "exercise 1 should pass after raising the antenna");
  assert.ok(await p.isVisible("#exNext"), "next-exercise button after a pass");
  assert.ok(/1 \/ 11/.test(await p.textContent("#exProg")), "progress counter");

  /* guided lesson walks all seven steps */
  await p.click("#tourBtn");
  for (let i = 1; i <= 7; i++) {
    assert.ok(new RegExp(`ขั้นที่ ${i} จาก 7`).test(await p.textContent("#tourStep")), `tour step ${i}`);
    await p.click("#tourNext");
  }
  assert.ok(await p.isHidden("#tour"), "tour closes after the last step");

  /* level + font size switches */
  assert.ok(await p.isHidden("#sSmith"), "Smith chart hidden at basic level");
  await p.click('[data-level="adv"]');
  assert.ok(await p.isVisible("#sSmith"), "Smith chart shown at advanced level");
  await p.click('[data-scale="1.3"]');
  const fsz = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  assert.ok(Math.abs(fsz - 20.8) < 0.2, "font scale 1.3 -> 20.8px, got " + fsz);

  /* phone width: no horizontal scroll */
  await p.setViewportSize({ width: 400, height: 900 });
  await p.waitForTimeout(300);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 400, "no horizontal scroll at 400px");

  assert.deepStrictEqual(errs, [], "console errors: " + errs.join(" | "));
  await b.close();
  srv.close();
  console.log("e2e smoke test passed");
})().catch(e => { console.error(e); process.exit(1); });
