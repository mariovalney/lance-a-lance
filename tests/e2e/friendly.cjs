// The friendly games: the picker and its level, kept on the device; a real move
// answered by the engine the way a game's is (in its own time, with sound, the
// screen still drawing) on a screen laid out like a game's; giving up; the back
// navigation from a game; and a wasm that does not load. Runs against a running
// server.
//
//   URL=http://127.0.0.1:3111 pnpm e2e:friendly
const { chromium } = require("playwright");
(async () => {
  const { OUT, signedIn } = require("./env.cjs");
  const b = await chromium.launch();
  const { base, ctx } = await signedIn(b);
  const p = await ctx.newPage();
  // Every move's sound starts with a knock, a noise burst played from a buffer.
  await p.addInitScript(() => {
    window.__knocks = 0;
    const create = AudioContext.prototype.createBufferSource;
    AudioContext.prototype.createBufferSource = function (...args) {
      window.__knocks++;
      return create.apply(this, args);
    };
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const problems = [];
  const check = (ok, what) => {
    console.log(`${ok ? "ok   " : "FALHA"} ${what}`);
    if (!ok) problems.push(what);
  };
  const path = () => new URL(p.url()).pathname;
  const state = async (page = p) => JSON.parse(await page.locator("[data-friendly]").getAttribute("data-friendly"));
  const until = async (pred, page = p) => {
    for (let i = 0; i < 100; i++) {
      if (pred(await state(page))) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };

  /* ---------- the home widget opens the picker, which lists the four modes ---------- */
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.locator("[aria-label='Amistoso']").click();
  check(path() === "/amistoso", `the home widget opens the picker (${path()})`);
  const variants = await p.locator("[data-variant]").evaluateAll((els) => els.map((el) => el.getAttribute("data-variant")));
  check(variants.join(",") === "kingofthehill,3check,racingkings,chess960", `four modes, in order (${variants.join(",")})`);
  const levels = () =>
    p.locator("[data-friendly-level]").evaluateAll((els) => els.map((el) => `${el.getAttribute("data-friendly-level")}:${el.getAttribute("aria-pressed")}`).join(","));
  check((await levels()) === "facil:false,medio:true,dificil:false", `three levels, Médio until one is picked (${await levels()})`);
  await p.screenshot({ path: `${OUT}/friendly-picker.png` });

  /* ---------- the level picked stays on the device ---------- */
  await p.locator('[data-friendly-level="facil"]').click();
  await p.reload({ waitUntil: "networkidle" });
  check((await levels()) === "facil:true,medio:false,dificil:false", `the level picked stays after a reload (${await levels()})`);

  /* ---------- a game has its own address and the engine answers a move ---------- */
  await p.locator('[data-variant="kingofthehill"]').click();
  check(path() === "/amistoso/kingofthehill", `the game has its own address (${path()})`);
  check(await until((s) => s.phase === "playing"), "the board loads and the game starts");
  check((await state()).turn === "white" && (await state()).ply === 0, "you move first");
  check((await state()).level === "facil", `at the level picked (${(await state()).level})`);
  check((await p.getByText("Nível fácil", { exact: true }).count()) === 1, "which the header names");
  check((await p.locator("[data-material]").getAttribute("data-material")) === "0", "the header shows the material balance");
  check((await p.locator("[data-game-rating]").count()) === 0, "and no rating, since nothing is rated");
  check((await p.getByText("Leve seu rei a uma das quatro casas centrais para vencer.").count()) === 1, "the bar tells the goal");

  const reply = await p.evaluate(async () => {
    const el = document.querySelector("[data-friendly]");
    const knocks = window.__knocks;
    let frame = 0;
    let last = performance.now();
    let drawing = true;
    const beat = (t) => {
      frame = Math.max(frame, t - last);
      last = t;
      if (drawing) requestAnimationFrame(beat);
    };
    requestAnimationFrame(beat);
    const started = performance.now();
    const moved = Boolean(window.__friendlyMove && window.__friendlyMove("e2e4"));
    if (moved) {
      await new Promise((done) => {
        const watch = new MutationObserver(() => JSON.parse(el.getAttribute("data-friendly")).ply >= 2 && done());
        watch.observe(el, { attributes: true });
        setTimeout(done, 10000);
      });
    }
    drawing = false;
    return { moved, ms: Math.round(performance.now() - started), frame: Math.round(frame), knocks: window.__knocks - knocks };
  });
  check(reply.moved, "a legal move is accepted through the board");
  check(await until((s) => s.ply >= 2 && s.turn === "white"), "the engine replies and the turn comes back to you");
  check(reply.ms >= 350, `the reply is not instant (${reply.ms} ms)`);
  check(reply.frame < 250, `the screen keeps drawing while the computer thinks (longest frame ${reply.frame} ms)`);
  check(reply.knocks === 2, `both moves make a sound (${reply.knocks})`);
  const listed = await p.locator("[aria-label='Lances da partida'] button").evaluateAll((els) => els.map((el) => el.textContent));
  check(listed.length === 2 && listed[0] === "e4", `the move list shows both moves (${listed.join(" ")})`);
  await p.screenshot({ path: `${OUT}/friendly-koth.png` });

  /* ---------- an illegal move is refused, and the bar says so as in a game ---------- */
  const bad = await p.evaluate(() => window.__friendlyMove && window.__friendlyMove("e4e8"));
  check(bad === false, "an illegal move is refused");
  await p.locator('[data-square="d2"]').first().tap();
  await p.locator('[data-square="d6"]').first().tap();
  check((await p.getByText("Esse lance não é permitido.", { exact: false }).count()) === 1, "a tap on a square the piece cannot reach is explained");
  check((await state()).ply === 2, "and plays nothing");

  /* ---------- giving up ends the game, and a new one starts from the bar ---------- */
  await p.getByRole("button", { name: "Abandonar" }).click();
  check(await until((s) => s.over && s.result === "computer"), "giving up ends the game as the computer's win");
  check((await p.locator('[data-friendly-result="computer"]').getByText("Você abandonou.").count()) === 1, "and the bar says why");
  await p.screenshot({ path: `${OUT}/friendly-over.png` });
  await p.getByRole("button", { name: "Jogar de novo" }).click();
  check(await until((s) => s.phase === "playing" && s.ply === 0), "a new game starts from the result");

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

  /* ---------- a wasm that does not load shows the error, and a new game tries again ---------- */
  // Without the service worker, so the route sees the worker's own fetch.
  const { ctx: cut } = await signedIn(b, { serviceWorkers: "block" });
  await cut.route(/\.wasm$/, (route) => route.abort());
  const q = await cut.newPage();
  q.on("pageerror", (e) => errors.push(e.message));
  await q.goto(base + "/amistoso/kingofthehill", { waitUntil: "networkidle" });
  check(await until((s) => s.phase === "error", q), "a wasm that does not load ends in the error, not loading forever");
  check((await q.locator('[data-square="e1"] [data-piece]').count()) === 1, "the board shows the start while the computer is missing");
  await cut.unroute(/\.wasm$/);
  await q.getByRole("button", { name: "Tentar de novo" }).click();
  check(await until((s) => s.phase === "playing", q), "and trying again starts a game");

  console.log(`problems: ${problems.length ? problems.join(" ; ") : "none"}`);
  console.log("errors", errors.length ? errors : "none");
  await b.close();
  process.exit(problems.length || errors.length ? 1 : 0);
})();
