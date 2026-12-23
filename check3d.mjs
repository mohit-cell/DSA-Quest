import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({
  preview: { port: 4199, strictPort: true },
  logLevel: "error",
});
let b;
try {
  b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 180));
  });
  p.on("console", (m) => {
    if (["warning", "error"].includes(m.type()))
      console.log(m.text().slice(0, 190));
  });
  p.setDefaultTimeout(15000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  async function snap(name) {
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "/tmp/realm-" + name + ".png" });
    console.log(name, await p.locator(".realm canvas").count());
  }
  await p.goto("http://localhost:4199");
  await p.locator(".hero").waitFor();
  await snap("home");
  await p.locator(".adventurer canvas").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  await p.setViewportSize({ width: 1300, height: 900 });
  await click("Pip companion");
  await p.locator(".realm.bot canvas").waitFor();
  await click("Close");
  await click("Customize");
  await click("Energy #ff385e");
  await snap("character");
  await click("World Map");
  await click("Next topic");
  await click("Previous topic");
  await snap("map");
  await click("Enter topic →");
  await snap("boss");
  await p
    .locator(".fight button")
    .filter({ hasText: "First Missing Positive" })
    .first()
    .click();
  await p.waitForFunction(() => window.monaco?.editor.getModels().length);
  await click("Submit Solution");
  await p
    .getByText(/Wrong Answer/)
    .first()
    .waitFor({ timeout: 30000 });
  await p
    .getByText(/25 \/ 100 HP/)
    .first()
    .waitFor();
  await p.evaluate(() =>
    window.monaco.editor
      .getModels()[0]
      .setValue(
        "class Solution:\n    def firstMissingPositive(self, nums):\n        n=1\n        while n in nums: n+=1\n        return n",
      ),
  );
  await click("Submit Solution");
  await p
    .getByText(/Accepted — Local Tests/)
    .first()
    .waitFor({ timeout: 30000 });
  await p
    .getByText(/Arrays · Defeated/i)
    .first()
    .waitFor();
  await p
    .getByText(/125 XP/)
    .first()
    .waitFor();
  await snap("won");
  await click("Pause or resume");
  await click("Submit Solution");
  await p
    .getByText("Already credited", { exact: true })
    .first()
    .waitFor({ timeout: 30000 });
  await p
    .getByText(/125 XP/)
    .first()
    .waitFor();
  console.log("Duplicate reward blocked");
  await p.reload();
  await click("Character");
  await p
    .getByText("Arrays blade", { exact: true })
    .first()
    .waitFor({ state: "attached" });
  console.log("Defeat and blade persisted");
  await click("Visualizations");
  await click("Generate Python trace");
  await p.locator(".trace input").first().waitFor();
  await p.locator(".trace input").first().focus();
  await p.keyboard.press("End");
  await snap("trace");
  await click("Settings");
  await click("Switch to 2D");
  await click("Dashboard");
  await snap("flat");
  if (await p.locator(".realm canvas").count())
    throw Error("WebGL still mounted");
  await click("World Map");
  await click("Enter topic →");
  await p
    .getByText(/Arrays · Defeated/i)
    .first()
    .waitFor();
  console.log("2D battle state verified");
  if (errors.length) throw Error(errors[0]);
} finally {
  await b?.close();
  await server.close();
}
