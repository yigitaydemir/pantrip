// Takes report screenshots of every screen and sheet of the Pantrip prototype.
//
//   npm run build && npm run screenshots
//
// Starts its own production server (`next start` on port 3123) unless BASE_URL is set,
// e.g. BASE_URL=https://pantrip.vercel.app npm run screenshots
// Images are written to screenshots/ (or SCREENSHOTS_DIR); existing numbered screenshots there are replaced.
// Every task's states are reached through the facilitator start states, like in a session.

import { spawn, type ChildProcess } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { chromium, devices, type Page } from "playwright";

const PORT = 3123;
const OUT_DIR = process.env.SCREENSHOTS_DIR ?? "screenshots";

async function waitForServer(url: string, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server at ${url} did not start. Did you run "npm run build"?`);
}

async function main() {
  let server: ChildProcess | undefined;
  let base = process.env.BASE_URL?.replace(/\/$/, "");
  if (!base) {
    base = `http://localhost:${PORT}`;
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore" });
    process.once("exit", () => server?.kill());
    await waitForServer(base);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  for (const f of readdirSync(OUT_DIR)) if (/^\d{2}-[\w-]+\.png$/.test(f)) rmSync(`${OUT_DIR}/${f}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    viewport: { width: 390, height: 844 }, // full iPhone 13 screen, as designed (CLAUDE.md)
    deviceScaleFactor: 2,
    reducedMotion: "reduce", // no sheet/toast animations in the images
  });
  const page = await context.newPage();
  const files: string[] = [];
  let n = 0;

  /** Saves screenshots/NN-<name>.png. */
  const shot = async (name: string, fullPage = false) => {
    await page.waitForTimeout(250);
    const file = `${OUT_DIR}/${String(++n).padStart(2, "0")}-${name}.png`;
    await page.screenshot({ path: file, fullPage });
    files.push(file);
    console.log("  ✓", file);
  };
  const toastGone = () => page.locator(".toast-in").waitFor({ state: "detached", timeout: 6000 }).catch(() => {});
  const sheet = () => page.getByRole("dialog");
  const button = (name: string | RegExp, scope: Page | ReturnType<Page["getByRole"]> = page) =>
    scope.getByRole("button", { name, exact: typeof name === "string" });
  const link = (name: string | RegExp) => page.getByRole("link", { name, exact: typeof name === "string" });

  const startState = async (task: "T1" | "T2" | "T3" | "T4") => {
    await page.goto(`${base}/facilitator`);
    await page.getByRole("button", { name: `Start state for ${task}` }).click();
    await page.waitForURL(`${base}/`);
    await toastGone();
  };

  // ---------- T1: Home and Pantry ----------
  console.log("T1");
  await startState("T1");
  await shot("F1-home-use-soon-empty");
  await button("Reminder set: 21:00 – take out mince").click();
  await shot("modal-under-development");
  await button("OK").click();

  await link("Open pantry").click();
  await shot("F2-pantry", true);
  const search = page.getByRole("searchbox", { name: "Search ingredients" });
  await search.fill("chicken");
  await shot("F2-pantry-search-not-in-pantry");
  await search.fill("onion");
  await shot("I2-already-in-pantry");
  await search.fill("chicken breast");
  await shot("F2-pantry-search-custom-ingredient");
  await button("Clear search").click();

  await button("Add ingredient").first().click();
  await shot("F2-add-ingredient-sheet");
  await sheet().getByRole("searchbox").fill("yogurt");
  await button(/^Yoghurt.*In pantry/, sheet()).click();
  await page.getByText("Already in your pantry", { exact: true }).waitFor();

  await button("Eggs: options").click();
  await shot("F2-pantry-item-sheet");
  await button("Close", sheet()).click();

  await search.fill("chicken");
  await button("Add Chicken to pantry").click();
  await search.fill("yogurt");
  await button("Yoghurt: mark to use first").click();
  assert.equal(await page.locator('[data-ingredient="custom:yogurt"]').count(), 0);
  await shot("F2-pantry-after-T1-toast");
  await toastGone();
  await link("Home").click();
  await shot("F1-home-use-soon-starred");

  // ---------- T2: Tonight, Dishes, Dish detail ----------
  console.log("T2");
  await startState("T2");
  await link("What can I cook tonight?").click();
  await page.getByText("Ayşe: courgette", { exact: true }).waitFor();
  await shot("F3-tonight-default");
  await button("30 min").click();
  await shot("F3-tonight-30-min-limit");
  await button("Show dishes").click();
  await shot("F4-dishes-30-min-limit", true);
  const soup = link(/^Spicy lentil soup/);
  await soup.getByText("Ready", { exact: true }).waitFor();
  await soup.getByText("Everyone eats", { exact: true }).waitFor();
  await soup.click();
  await shot("F5-dish-detail-ready");
  await button("See recipe").click();
  assert.equal(await sheet().getByRole("listitem").count(), 3);
  await shot("F5-spicy-lentil-soup-recipe");
  await button("Close", sheet()).click();

  // ---------- T3: Swap, list, sharing ----------
  console.log("T3");
  await startState("T3");
  await page.getByRole("searchbox", { name: "Search dishes" }).fill("chicken saute");
  await shot("F1-chicken-saute-search");
  await link(/^Chicken sauté/).click();
  const nutrition = page.getByRole("region", { name: "Estimated nutrition per serving" });
  await nutrition.getByText("381 kcal", { exact: true }).waitFor();
  await shot("F5-dish-detail-before-swap");
  await button("Swap tomato paste").click();
  await shot("F6-swap-sheet");
  await button("Fresh tomatoes", sheet()).click();
  await nutrition.getByText("384 kcal", { exact: true }).waitFor();
  await page.getByRole("listitem").filter({ hasText: "Tomato paste" }).getByText("200 g", { exact: true }).waitFor();
  await toastGone();
  await shot("F5-dish-detail-after-swap");
  await button("See recipe").click();
  await sheet().getByText("Use fresh tomatoes instead of tomato paste.", { exact: true }).waitFor();
  await shot("F5-recipe-with-substitution");
  await button("Close", sheet()).click();
  await link("Back").click();
  await page.waitForURL(`${base}/`);
  await link("What can I cook tonight?").click();
  await button("Show dishes").click();
  await shot("F4-dishes-after-swap", true);
  await link(/^Chicken sauté/).click();
  await button("Add all missing to list (1)").click();
  await shot("F5-added-to-list-toast");
  await toastGone();
  await shot("F5-all-missing-on-list");

  await page.goto(`${base}/list`);
  await shot("F8-shopping-list");
  await button("Share…").click();
  await shot("I4-share-step-1-what");
  await button(/^Only items for Chicken sauté/, sheet()).click();
  await shot("I4-share-step-2-who");
  await button("Ali, son", sheet()).click();
  await button("Change recipient", sheet()).click();
  await button("Ahmet, partner", sheet()).click();
  assert.match(await sheet().innerText(), /Sending to Ahmet, partner/);
  assert.deepEqual(await sheet().getByRole("listitem").allTextContents(), ["• Bread"]);
  await shot("I4-share-step-3-preview");
  await button("Simulate send", sheet()).click();
  await shot("I4-sent-toast");
  await toastGone();
  await button("Share…").click();
  await button(/^Whole list/, sheet()).click();
  await button(/^Ahmet/, sheet()).click();
  await shot("I4-share-step-3-preview-whole-list");
  await button("Close", sheet()).click();

  // ---------- T4: My household ----------
  console.log("T4");
  await startState("T4");
  await link("What can I cook tonight?").click();
  await link("Edit dislikes").click();
  await shot("F7-household");
  await button(/^Ahmet/).click();
  await shot("I1-member-sheet");
  await button("Add", sheet()).click();
  await button("spicy", sheet()).click();
  await page.keyboard.press("Tab"); // move focus away from the text field
  await shot("I1-member-sheet-spicy-added");
  await button("Close", sheet()).click();
  await shot("I1-save-changes-dialog");
  await page.getByRole("alertdialog").getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("status").getByText(/^Saved for Ahmet/).waitFor();
  await shot("F7-household-dislike-saved");
  await page.getByText("Oven", { exact: true }).click();
  await shot("F7-household-oven-unticked-toast");
  await page.getByText("Oven", { exact: true }).click(); // tick again
  await toastGone();
  await link("Back").click();
  await page.waitForURL(`${base}/tonight`);
  const ahmetDislike = page.getByText("Ahmet: spicy", { exact: true });
  await ahmetDislike.waitFor();
  await button("Ahmet").click();
  await ahmetDislike.waitFor({ state: "hidden" });
  await button("Ahmet").click();
  await ahmetDislike.waitFor();
  await shot("F3-tonight-dislikes-applied");
  await button("Show dishes").click();
  await soup.getByText("Ahmet won't eat", { exact: true }).waitFor();
  await shot("F4-dishes-ahmet-wont-eat", true);
  await link("Edit dislikes").click();
  await page.waitForURL(`${base}/household?from=dishes`);
  await link("Back").click();
  await page.waitForURL(`${base}/dishes`);
  await link("Home").click();
  await page.waitForURL(`${base}/`);

  // ---------- Facilitator ----------
  console.log("Facilitator");
  await page.goto(`${base}/facilitator`);
  await shot("facilitator-page");

  // Leave the app in the seed state.
  await button("Reset everything").click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Reset everything" }).click();

  await browser.close();
  server?.kill();
  console.log(`\n${files.length} screenshots saved to ${OUT_DIR}/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
