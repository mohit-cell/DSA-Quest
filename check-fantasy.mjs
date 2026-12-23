import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4223, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({ viewport: { width: 1390, height: 930 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", m=>{ if(m.type()==="error" && /shader|THREE.WebGL/i.test(m.text())) errors.push(m.text()) })
  const button = (name) => p.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  await p.goto("http://localhost:4223");
  await click("Collapse sidebar");
  assert.equal(await p.locator("aside").evaluate((a) => a.offsetWidth), 72);
  await click("Character");
  await p.getByRole("button", { name: /Glacial lance/ }).click();
  await p.getByText("✓ Saved locally").first().waitFor({ state: "attached" });
  await p.reload();
  await button("Expand sidebar").waitFor();
  await click("Character");
  assert.equal(
    await p
      .getByRole("button", { name: /Glacial lance/ })
      .getAttribute("aria-pressed"),
    "true",
  );
  await click("World Map");
  await click("3D islands");
  await p.locator(".realm.map canvas").waitFor();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "/tmp/isles.png" });
  await click("Next topic");
  await p.getByText("Vault of Echoes").waitFor();
  await click("Enter topic →");
  await click("✦ Preview Glacial lance");
  await click("Settings");
  await p.getByLabel("Graphics quality").selectOption("Low");
  await click("Dashboard");
  await click("Continue Quest");
  await p.waitForFunction(() => window.monaco?.editor.getModels().length);
  const w = () =>
    p
      .locator(".monaco-editor")
      .first()
      .evaluate((a) => a.offsetWidth);
  const wide = await w();
  await click("Expand sidebar");
  await p.waitForFunction(
    (size) => document.querySelector(".monaco-editor").offsetWidth < size,
    wide,
  );
  await click("Collapse sidebar");
  await p.waitForFunction(
    (size) => document.querySelector(".monaco-editor").offsetWidth === size,
    wide,
  );
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator("header .mobile").click();
  await click("Character");
  await p.locator(".realm canvas").waitFor();
  await p.waitForTimeout(800);
  await p.screenshot({ path: "/tmp/lowmobile.png" });
  assert.deepEqual(errors, []);
  console.log(
    "Sidebar persistence, editor resize, spell equip, preview, islands, mobile and low graphics passed.",
  );
} finally {
  await browser?.close();
  await server.close();
}
