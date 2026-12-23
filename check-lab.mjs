import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  preview: { port: 4217, strictPort: true },
  logLevel: "error",
});
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({ viewport: { width: 1370, height: 970 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("pageerror", e.message);
  });
  p.setDefaultTimeout(25000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  async function snap(n) {
    await p.waitForTimeout(600);
    await p.screenshot({ path: "/tmp/lab-" + n + ".png" });
    console.log(n, (await p.locator("article").innerText()).slice(0, 180));
  }
  await p.goto("http://localhost:4217");
  await click("World Map");
  await snap("world");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile-map");
  await p.setViewportSize({ width: 1370, height: 970 });
  await click("Tree Forest");
  await click("Zoom in");
  await click("Enter topic →");
  await click("Python Lab");
  const ready = async () => {
    await p.getByRole("button", { name: "Run code", exact: true }).waitFor();
    if (await p.locator(".lab pre.Hard").count())
      throw Error(await p.locator(".lab pre.Hard").first().innerText());
  };
  await ready();
  await snap("list");
  await p.setViewportSize({ width: 390, height: 844 });
  const guide = p.locator(".labIntro .operationGuide");
  const operation = p.getByLabel("Operation", { exact: true });
  await operation.selectOption("pop");
  assert.match(await guide.innerText(), /last item/);
  await snap("mobile-lab");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 1370, height: 970 });
  await p.getByLabel("Operation", { exact: true }).selectOption("insert");
  await click("Apply");
  await ready();
  await p.locator(".slot b").getByText("7", { exact: true }).first().waitFor();
  for (const name of ["Set", "Tuple", "Min-heap", "Graph", "AVL", "Memory", "Bits"]) {
    await p.getByLabel("Data structure", { exact: true }).selectOption(name);
    await ready();
    if (name === "Set") {
      await operation.selectOption("pop");
      assert.match(await guide.innerText(), /arbitrary element.*KeyError/);
      await operation.selectOption("discard");
      assert.match(await guide.innerText(), /no error/);
    }
    if (name === "Graph") {
      await click("Set edge");
      await ready();
      await p
        .locator(".diagramScroll text")
        .getByText("6", { exact: true })
        .first()
        .waitFor({ timeout: 3500 })
        .catch(async () => {
          assert((await p.locator(".diagramScroll").innerText()).includes("6"));
        });
      await click("Make directed");
      await ready();
      await p.getByText("Graph editor · Directed", { exact: true }).waitFor();
      await click("Apply");
      await ready();
    }
    await snap(name);
  }
  await click("Compare");
  await p
    .locator(".lab section")
    .getByRole("button", { name: "Compare", exact: true })
    .click();
  await p.locator(".meter").first().waitFor();
  await snap("compare");
  for (const name of [
    "Membership",
    "Key lookup",
    "Priority insert",
    "Front insert",
    "Materialization",
    "Summation",
    "Edge lookup",
    "Sorted inserts",
  ]) {
    await p
      .locator(".lab section select")
      .first()
      .selectOption({ label: name });
    await p
      .locator(".lab section")
      .getByRole("button", { name: "Compare", exact: true })
      .click();
    await p.locator(".meter").first().waitFor();
    console.log("checked", name);
  }
  await click("Challenges");
  await click("4");
  await p.getByText("60 XP", { exact: true }).first().waitFor();
  await click("4");
  await p.getByText("60 XP", { exact: true }).first().waitFor();
  console.log("Reward verified");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.close();
}
