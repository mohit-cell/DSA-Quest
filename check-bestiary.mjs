import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4224, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({ viewport: { width: 1280, height: 920 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const arena = () =>
    p
      .getByRole("button", { name: /Boss Battle/ })
      .first()
      .click();
  await p.goto("http://localhost:4224");
  await arena();
  const cards = p.locator(".monsterCard");
  assert.equal(await cards.count(), 40);
  const species = new Set();
  const canvas = p.locator(".fight .realm canvas");
  await canvas.waitFor();
  await p.waitForTimeout(900);
  await p.locator(".cards").screenshot({ path: "/tmp/roster.png" });
  for (let i = 0; i < 40; i++) {
    await p.getByLabel("Topic", { exact: true }).selectOption(String(i));
    await canvas.waitFor();
    await p.waitForTimeout(210);
    const name = await p.locator(".fight h2").innerText();
    assert((await cards.nth(i).innerText()).includes(name));
    species.add((await p.locator(".guardianSpecies").innerText()).split(" · ")[1]);
    if ([0, 1, 4, 16, 20, 24, 32, 39].includes(i)) {
      await p.waitForTimeout(450);
      await p
        .locator(".fight .realm")
        .screenshot({ path: "/tmp/monster-" + i + ".png" });
    }
  }
  assert.equal(species.size, 40);
  console.log("40 guardian models and species checked");
  await p.locator(".spellCast").click();
  await click("Settings");
  await click("Switch to 2D");
  await click("Game Modes");
  await arena();
  await p.locator(".fight .monsterArt").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await cards.nth(1).click();
  await p.waitForTimeout(400);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.deepEqual(errors, []);
  console.log("2D, spell preview and mobile checks passed");
} finally {
  await browser?.close();
  await server.close();
}
