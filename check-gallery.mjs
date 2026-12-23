import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4199, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({ viewport: { width: 1300, height: 950 } });
  p.setDefaultTimeout(14000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.goto("http://localhost:4199");
  await click("Character");
  await p.locator(".realm.adventurer canvas").waitFor();
  await click("Energy #ff385e");
  for (const rank of ["Explorer", "Specialist"]) {
    await click("Preview " + rank);
    await p.locator(".realm.adventurer canvas").waitFor();
    await p.waitForTimeout(950);
    await p.locator(".studio").screenshot({ path: "/tmp/" + rank + ".png" });
  }
  await click("Preview Legendary");
  await p.waitForTimeout(1300);
  await p.screenshot({ path: "/tmp/looks.png" });
  assert(
    await p.getByRole("button", { name: "Equip rank defaults" }).isDisabled(),
  );
  await click("Next rank");
  assert(await p.getByText("Mohit · Rookie").first().isVisible());
  assert.equal(
    await p.getByRole("button", { name: "Energy #ff385e" }).innerText(),
    "✓",
  );
  await p.getByLabel("View character").selectOption({ label: "Array Titan" });
  await p.locator(".realm.boss canvas").waitFor();
  await p
    .getByLabel("View character")
    .selectOption({ label: "Pip · Companion" });
  await p.locator(".realm.bot canvas").waitFor();
  await click("Preview Master");
  await p.setViewportSize({ width: 390, height: 850 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/looks-mobile.png" });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 1300, height: 950 });
  await click("Settings");
  await click("Switch to 2D");
  await click("Character");
  for (const rank of ["Explorer", "Specialist", "Grandmaster"]) {
    await click("Preview " + rank);
    assert.equal(await p.locator(".displayModel svg.paper").count(), 1);
  }
  await click("Back to my character");
  assert.equal(
    await p.getByRole("button", { name: "Energy #ff385e" }).innerText(),
    "✓",
  );
  assert.deepEqual(errors, []);
  console.log("Gallery passed");
} finally {
  await browser?.close();
  await server.close();
}
