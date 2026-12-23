import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  let p = await b.newPage({ viewport: { width: 1366, height: 930 } });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => console.log("error", e.message));
  await p.goto("http://localhost:4173");
  let click = (s) =>
    p.getByRole("button", { name: s, exact: true }).first().click();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "/tmp/quest.png" });
  await click("Continue Quest");
  await p.waitForFunction(() => window.monaco?.editor.getModels().length);
  await click("Run Code");
  await p
    .getByText(/Wrong Answer/)
    .first()
    .waitFor();
  console.log("Wrong answer verified");
  await p.evaluate(() =>
    window.monaco.editor.getModels()[0].setValue("while True: pass"),
  );
  await click("Run Code");
  await p
    .getByText(/Time Limit Exceeded/)
    .first()
    .waitFor({ timeout: 24000 });
  console.log("Timeout verified");
  console.log((await p.locator("article").innerText()).slice(-400));
  await p.evaluate(() =>
    window.monaco.editor
      .getModels()[0]
      .setValue(
        "class Solution:\n    def maxProfit(self, prices):\n        return sum(max(0,b-a) for a,b in zip(prices, prices[1:]))",
      ),
  );
  await click("Submit Solution");
  await p
    .getByText(/Accepted — Local Tests/)
    .first()
    .waitFor();
  console.log(await p.locator("header").innerText());
  await p.waitForTimeout(500);
  await p.reload();
  await click("Problems");
  await p
    .getByText("Best Time to Buy and Sell Stock II", { exact: true })
    .first()
    .click();
  await p.waitForFunction(() => window.monaco?.editor.getModels().length);
  if (
    !(await p.evaluate(() =>
      window.monaco.editor.getModels()[0].getValue().includes("return sum"),
    ))
  )
    throw Error("draft");
  await click("Submit Solution");
  await p
    .getByText(/Accepted — Local Tests/)
    .first()
    .waitFor();
  if (!(await p.locator("header").innerText()).includes("75 XP"))
    throw Error("Duplicate XP");
  console.log("Draft, history and XP verified");
  await click("Visualizations");
  await click("Generate Python trace");
  await p.locator(".trace").waitFor();
  console.log("Trace controls verified");
  await click("Play");
  await p.waitForTimeout(500);
  console.log(
    await p
      .locator(".trace")
      .innerText()
      .then((x) => x.slice(0, 140)),
  );
  console.log((await p.locator("article").innerText()).slice(0, 400));
  for (let s of [
    "World Map",
    "Revision",
    "Analytics",
    "Achievements",
    "Python Library",
    "Settings",
    "Game Modes",
    "Problems",
    "Dashboard",
  ])
    await click(s);
  await p.setViewportSize({ width: 390, height: 820 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/qmobile.png" });
} finally {
  await b.close();
}
