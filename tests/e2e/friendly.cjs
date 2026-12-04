// The friendly games: the picker, a real move answered by the engine, and the
// back navigation from a game. Runs against a running server.
//
//   URL=http://127.0.0.1:3111 pnpm e2e:friendly
const { chromium } = require("playwright");
(async () => {
  const { OUT, signedIn } = require("./env.cjs");
  const b = await chromium.launch();
  const { base, ctx } = await signedIn(b);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const problems = [];
  const check = (ok, what) => {
    console.log(`${ok ? "ok   " : "FALHA"} ${what}`);
    if (!ok) problems.push(what);
  };
  const path = () => new URL(p.url()).pathname;
  const state = async () => JSON.parse(await p.locator("[data-friendly]").getAttribute("data-friendly"));
  const until = async (pred) => {
    for (let i = 0; i < 100; i++) {
      if (pred(await state())) return true;
      await p.waitForTimeout(100);
    }
    return false;
  };

  /* ---------- the home widget opens the picker, which lists the four modes ---------- */
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.locator("[aria-label='Amistoso']").click();
  check(path() === "/amistoso", `the home widget opens the picker (${path()})`);
  const variants = await p.locator("[data-variant]").evaluateAll((els) => els.map((el) => el.getAttribute("data-variant")));
  check(variants.join(",") === "kingofthehill,3check,racingkings,chess960", `four modes, in order (${variants.join(",")})`);
  await p.screenshot({ path: `${OUT}/friendly-picker.png` });

  /* ---------- a game has its own address and the engine answers a move ---------- */
  await p.locator('[data-variant="kingofthehill"]').click();
  check(path() === "/amistoso/kingofthehill", `the game has its own address (${path()})`);
  check(await until((s) => s.phase === "playing"), "the board loads and the game starts");
  check((await state()).turn === "white" && (await state()).ply === 0, "you move first");

  const moved = await p.evaluate(() => window.__friendlyMove && window.__friendlyMove("e2e4"));
  check(moved === true, "a legal move is accepted through the board");
  check(await until((s) => s.ply >= 2 && s.turn === "white"), "the engine replies and the turn comes back to you");
  await p.screenshot({ path: `${OUT}/friendly-koth.png` });

  /* ---------- an illegal move is refused ---------- */
  const bad = await p.evaluate(() => window.__friendlyMove && window.__friendlyMove("e4e8"));
  check(bad === false, "an illegal move is refused");

  /* ---------- back goes game -> picker -> home ---------- */
  await p.goBack({ waitUntil: "commit" }).catch(() => undefined);
  await p.waitForTimeout(300);
  check(path() === "/amistoso", `back from the game returns to the modes (${path()})`);
  await p.goBack({ waitUntil: "commit" }).catch(() => undefined);
  await p.waitForTimeout(300);
  check(path() === "/", `back from the modes returns home (${path()})`);

  /* ---------- three-check shows its counter ---------- */
  await p.goto(base + "/amistoso/3check", { waitUntil: "networkidle" });
  check(await until((s) => s.phase === "playing"), "three-check loads");
  check((await p.locator("[data-friendly-checks]").count()) === 1, "and shows the check counter");

  /* ---------- an unknown mode drops back to the picker ---------- */
  await p.goto(base + "/amistoso/naoexiste", { waitUntil: "networkidle" });
  await p.waitForTimeout(300);
  check(path() === "/amistoso", `an unknown mode falls back to the picker (${path()})`);

  console.log(`problems: ${problems.length ? problems.join(" ; ") : "none"}`);
  console.log("errors", errors.length ? errors : "none");
  await b.close();
  process.exit(problems.length || errors.length ? 1 : 0);
})();
