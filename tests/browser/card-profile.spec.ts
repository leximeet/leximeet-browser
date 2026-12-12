import { test, expect } from "./fixtures";
import { workspace, navigate, addWord, facts } from "./ui-helpers";
test("真词条的预览和词卡同序，键盘定制重开仍生效，三档均保留来源", async ({
  extension,
}, info) => {
  const page = await workspace(extension);
  await page.getByRole("button", { name: "跳过引导", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 830 });
  await addWord(page, "run");
  const card = page.getByRole("article", { name: "单词词卡" });
  const dialog = page.getByRole("dialog", { name: "词卡显示设置" });
  const open = () => card.getByRole("button", { name: "词卡显示设置" }).click();
  const save = async () => {
    await dialog.getByRole("button", { name: "保存词卡设置" }).click();
    await expect(dialog).toHaveCount(0);
  };
  await expect(card.locator(".v3-card-summary")).toHaveText("奔跑；跑步");
  await expect(card.locator(".lm-sense").first()).toContainText("n.");
  const meaning = card.getByRole("button", { name: "释义", exact: true });
  const context = card.getByRole("button", { name: /^语境/ });
  await meaning.press("ArrowRight");
  await expect(context).toBeFocused();
  await expect(context).toHaveAttribute("aria-pressed", "true");
  await expect(card.getByText("尚未保存阅读语境")).toBeVisible();
  await context.press("Home");
  await expect(meaning).toBeFocused();
  await expect(meaning).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("button", { name: "展开全部 77 个义项" }).click();
  await expect(card.locator(".lm-sense")).toHaveCount(77);
  await open();
  for (const name of ["逐义释义", "来源与审核"])
    await expect(dialog.getByRole("checkbox", { name })).toBeDisabled();
  await dialog.getByRole("button", { name: "上移词形变化" }).press("Space");
  await expect(dialog.locator(".card-preview [data-field]").nth(1)).toHaveAttribute(
    "data-field",
    "forms",
  );
  await dialog.getByRole("checkbox", { name: "候选音标" }).uncheck();
  await expect(dialog.locator(".card-preview .phonemes")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("browser-card-editor.png") });
  await save();
  const notice = page.locator(".v3-runtime-notice");
  await expect(notice).toHaveCSS("pointer-events", "none");
  await card.locator(".card-credits summary").click();
  await expect(card.getByText(/CC BY-SA 4.0/)).toBeVisible();
  await expect(notice).toHaveCount(0, { timeout: 6000 });
  expect((await facts(page)).workspace.card.level).toBe("custom");
  await page.reload();
  await navigate(page, "我的词库");
  await expect(card.locator("[data-field]").nth(1)).toHaveAttribute(
    "data-field",
    "forms",
  );
  await expect(card.locator(".phonemes")).toHaveCount(0);
  for (const level of ["简约", "完整", "适中"]) {
    await open();
    await dialog.getByRole("button", { name: level, exact: true }).click();
    await save();
    await expect(card.locator(".lm-sense")).toHaveCount(level === "简约" ? 1 : 3);
    await expect(card.locator(".card-credits")).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    await card.evaluate((el: Element) => el.scrollIntoView({ block: "start" }));
    await page.screenshot({ path: info.outputPath("browser-card-" + level + ".png") });
  }
});
