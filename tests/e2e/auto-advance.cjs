// A lesson never moves on by itself: after a correct answer it waits for "Continuar" (touch taps).
const { chromium } = require("playwright");
(async () => {
  const { OUT: S, signedIn } = require("./env.cjs");
  const b = await chromium.launch();
  const { base: SITE, ctx } = await signedIn(b);
  const p = await ctx.newPage();
  const problems = [];
  const check = (ok, what) => {
    console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
    if (!ok) problems.push(what);
  };
  await p.goto(SITE + "/aprender", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /Valor das peças/ }).first().click();
  await p.waitForTimeout(200);
  await p.getByRole("button", { name: new RegExp(process.env.LESSON || "Trocas boas") }).first().click();
  await p.waitForTimeout(400);
  const tap = async (sq) => { await p.locator(`[data-square="${sq}"]`).first().tap(); await p.waitForTimeout(90); };
  const progress = () => p.locator("header [role=progressbar]").getAttribute("aria-valuenow").catch(() => "?");
  let answered = 0;
  for (let i = 0; i < 30; i++) {
    if (await p.getByText("Para revisar").count()) break;
    const sol = await p.locator("main[data-solution]").first().getAttribute("data-solution", { timeout: 1500 }).catch(() => null);
    if (!sol) { await p.waitForTimeout(300); continue; }
    const s = JSON.parse(sol);
    if (s.continue) { await p.getByRole("button", { name: /^Continuar/ }).first().tap(); await p.waitForTimeout(300); continue; }
    if (s.choose) await p.locator(`[data-option-id="${s.choose}"]`).tap();
    else if (s.moves) for (const mv of s.moves) { await tap(mv.from); await tap(mv.to); await p.waitForTimeout(700); }
    else if (s.tap) for (const q of s.tap) await tap(q);
    await p.waitForTimeout(400);
    const before = await progress();
    await p.waitForTimeout(3000);
    const after = await progress();
    const still = before === after && !(await p.getByText("Para revisar").count());
    check(still, `${Object.keys(s)[0]}: the answer stays on screen (${before} -> ${after})`);
    if (!still) await p.screenshot({ path: S + "/auto-moved.png" });
    const next = p.getByRole("button", { name: /^Continuar$/ }).first();
    check((await next.count()) > 0, "Continuar is offered");
    await next.tap().catch(() => undefined);
    await p.waitForTimeout(400);
    check(still ? (await progress()) !== before || (await p.getByText("Para revisar").count()) > 0 : true, "and tapping it moves on");
    answered++;
  }
  check(answered >= 3, `answered ${answered} exercises`);
  console.log(`problems: ${problems.length ? problems.join(" ; ") : "none"}`);
  await b.close();
  process.exit(problems.length ? 1 : 0);
})();
