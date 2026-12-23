import { chromium } from "playwright";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const profile = await mkdtemp(join(tmpdir(), "quest-restart-"));
const url = "http://localhost:4173/";
for (const pass of [1, 2]) {
  const browser = await chromium.launchPersistentContext(profile, {
    channel: "chrome",
    headless: true,
  });
  try {
    const page = browser.pages()[0];
    page.setDefaultTimeout(20000);
    page.on("pageerror", (e) => console.log(e.message));
    await page.goto(url);
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await click("Settings");
    const field = page.getByLabel("Player name");
    if (pass === 1) await field.fill("Restart check");
    else assert.equal(await field.inputValue(), "Restart check");
    await click("Dashboard");
    await click("Continue Quest");
    await page.waitForFunction(() => window.monaco?.editor.getModels().length);
    if (pass === 1) {
      await page.evaluate(() =>
        window.monaco.editor.getModels()[0].setValue("# locally saved draft"),
      );
      await click("Journal");
      await page
        .locator("textarea:visible")
        .first()
        .fill("Resume after restart");
    } else {
      assert.equal(
        await page.evaluate(() =>
          window.monaco.editor.getModels()[0].getValue(),
        ),
        "# locally saved draft",
      );
      await click("Journal");
      assert.equal(
        await page.locator("textarea:visible").first().inputValue(),
        "Resume after restart",
      );
    }
    await page.getByText("✓ Saved locally").first().waitFor();
    console.log(
      pass === 1
        ? "Saved profile, draft and notes"
        : "Recovered profile, draft and notes after Chrome restart",
    );
  } finally {
    await browser.close();
  }
}
