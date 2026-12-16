// Playing with no connection: the install keeps both engines, so with the
// network cut the app offers what runs in the browser and plays a game against
// the computer and a friendly game on the device, neither sent nor rated. The
// open game is kept on the device, so a reload resumes it, and so is the last
// one finished, analysed in the browser. A game started while the server is
// out of reach is played the same way, and coming back online opens the
// account as it was.
//
//   pnpm e2e:prepare && URL=http://127.0.0.1:3111 pnpm e2e:offline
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
  const game = async () => JSON.parse(await p.locator("main[data-game]").getAttribute("data-game"));
  /** Waits until it is the player's turn, or the game is over, up to 20 s. */
  const myTurn = async () => {
    for (let i = 0; i < 100; i++) {
      const g = await game();
      if (g.phase === "over" || g.phase === "failed") return g;
      if (g.phase === "playing" && g.legal.length) return g;
      await p.waitForTimeout(200);
    }
    return game();
  };
  const tap = async (sq) => {
    await p.locator(`[data-square="${sq}"]`).first().tap();
    await p.waitForTimeout(80);
  };
  const playOne = async (g) => {
    const move = g.legal.find((m) => m.length === 4) ?? g.legal[0];
    await tap(move.slice(0, 2));
    await tap(move.slice(2, 4));
    return myTurn();
  };
  const until = async (pred, tries = 100) => {
    for (let i = 0; i < tries; i++) {
      if (await pred().catch(() => false)) return true;
      await p.waitForTimeout(100);
    }
    return false;
  };
  const friendly = async () => JSON.parse(await p.locator("[data-friendly]").getAttribute("data-friendly"));
  const button = (name) => p.getByRole("button", { name, exact: true });
  const footerText = async () => (await p.locator("body").textContent()) ?? "";
  const progress = async () => (await ctx.request.get(`${base}/api/progress`)).json();
  const stored = () => p.evaluate(() => localStorage.getItem("lance-a-lance:offline-game:v1"));

  /* ---------- installed, the app keeps both engines ---------- */
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.evaluate(() => navigator.serviceWorker.ready);
  // The first visit installs the service worker; the next load is the one it serves.
  if (!(await p.evaluate(() => Boolean(navigator.serviceWorker.controller)))) await p.reload({ waitUntil: "networkidle" });
  const cached = await p.evaluate(async () => {
    const paths = [];
    for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) paths.push(new URL(r.url).pathname);
    return paths;
  });
  check(cached.some((u) => /^\/engine\/stockfish.*\.wasm$/.test(u)), "the install keeps the chess engine");
  check(cached.some((u) => /^\/assets\/ffish-.*\.wasm$/.test(u)), "and the friendly games' rules");

  /* ---------- with the network cut, the app offers the games ---------- */
  await ctx.setOffline(true);
  await p.reload({ waitUntil: "load" });
  check(await until(() => p.getByText("Sem conexão").first().isVisible()), "offline, the app says it has no connection");
  check(await button("Jogar contra o computador").isVisible(), "and offers a game against the computer");
  await p.screenshot({ path: `${OUT}/offline-screen.png` });

  await button("Jogar contra o computador").click();
  check(path() === "/partida", `the game has its address (${path()})`);
  check(await until(async () => (await game()).phase === "setup"), "the setup shows");
  check((await footerText()).includes("não fica salva e não vale rating"), "and says the game is neither saved nor rated");
  check((await p.locator("[data-game-rating]").count()) === 0, "no rating is shown, since the account's is not here");
  check((await p.getByRole("button", { name: "Partidas anteriores" }).count()) === 0, "nor the way to the finished games");
  await p.screenshot({ path: `${OUT}/offline-setup.png` });

  await p.locator('[data-level="400"]').click();
  await p.locator('[data-side="w"]').click();
  await p.getByRole("button", { name: /^Começar/ }).click();
  let g = await myTurn();
  check(g.phase === "playing" && g.offline === true, `the game starts on the device (${g.phase}, offline ${g.offline})`);
  g = await playOne(g);
  check(g.phase === "playing" && g.moves === 2 && g.turn === "w", `the engine answers with no connection (${g.moves} moves)`);
  check((await p.locator("header").textContent()).includes("sem conexão"), "the header says the game has no connection");
  await p.screenshot({ path: `${OUT}/offline-game.png` });

  // The device keeps the open game: closing the app does not lose it.
  check(JSON.parse((await stored()) ?? "{}").moves?.length === 2, "the open game is kept on the device");
  await p.reload({ waitUntil: "load" });
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 2 && g.offline === true, `a reload resumes it (${g.phase}, ${g.moves} moves)`);

  // Leaving the screen and coming back resumes the game.
  await p.getByRole("button", { name: "Voltar ao início" }).click();
  check(await until(() => button("Continuar a partida").isVisible()), "back goes to the offline screen, which offers the open game");
  await button("Continuar a partida").click();
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 2 && g.offline === true, `and coming back resumes the game (${g.moves} moves)`);

  // Nothing is rated, so abandoning ends it at once.
  await p.getByRole("button", { name: "Abandonar" }).click();
  check(await until(async () => (await game()).phase === "over"), "abandoning ends the game with no confirmation");
  check((await footerText()).includes("Partida sem conexão não vale rating."), "the result says it was not rated");
  check((await stored()) === null, "and the device forgets it as the open game");
  await p.screenshot({ path: `${OUT}/offline-over.png` });

  // Its analysis runs in the browser and stays on the device with it.
  await p.getByRole("button", { name: "Ver análise" }).click();
  check(await until(async () => (await game()).phase === "review", 50), "the end offers the analysis, and the review opens with no connection");
  const local = (await game()).id;
  check(/^\/partidas\/local-/.test(path()) && (await game()).offline === true, `at the local game's address (${path()})`);
  check(await until(async () => (await game()).analysis === "done", 300), "the analysis runs on the device");
  await p.reload({ waitUntil: "load" });
  check(
    await until(async () => {
      const r = await game();
      return r.phase === "review" && r.id === local && r.analysis === "done";
    }),
    "a reload keeps the review and its analysis",
  );
  await p.screenshot({ path: `${OUT}/offline-review.png` });
  await p.getByRole("button", { name: "Voltar para a partida" }).click();
  check(await until(async () => (await game()).phase === "setup"), "and its back arrow goes to a new game");

  /* ---------- a friendly game, with no connection ---------- */
  await p.getByRole("button", { name: "Voltar ao início" }).click();
  await button("Amistoso").click();
  await p.locator('[data-variant="kingofthehill"]').click();
  check(await until(async () => (await friendly()).phase === "playing"), "a friendly game starts with no connection");
  await p.evaluate(() => window.__friendlyMove("e2e4"));
  check(await until(async () => (await friendly()).ply === 2, 200), "and the computer answers");
  await p.screenshot({ path: `${OUT}/offline-friendly.png` });

  /* ---------- back online, the account opens as it was ---------- */
  await p.goto(base + "/", { waitUntil: "load" });
  check(await until(() => button("Jogar contra o computador").isVisible()), "the offline screen at the home address");
  await ctx.setOffline(false);
  const card = p.locator("[aria-label='Partida contra o computador']");
  check(await until(() => card.isVisible(), 150), "with the connection back, the home opens by itself");
  const after = await progress();
  check(after.progress.games.played === 0 && after.progress.games.current === null, "and no game was saved");

  /* ---------- the server out of reach when a game starts ---------- */
  await card.click();
  await p.route("**/api/games", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await p.locator('[data-level="400"]').click();
  await p.getByRole("button", { name: /^Começar/ }).click();
  g = await myTurn();
  check(g.phase === "playing" && g.offline === true, "a game the server cannot start is played on the device");
  check((await p.locator("[data-game-rating]").count()) === 1, "with the account's rating still shown");
  if (g.turn === g.player) g = await playOne(g);
  else g = await myTurn();
  check(g.phase === "playing", `the engine plays it (${g.moves} moves)`);
  const moves = g.moves;
  await p.reload({ waitUntil: "networkidle" });
  g = await myTurn();
  check(g.phase === "playing" && g.offline === true && g.moves === moves, `a reload with the server back resumes it on the device (${g.moves} moves)`);
  await p.getByRole("button", { name: "Abandonar" }).click();
  check(await until(async () => (await game()).phase === "over"), "it ends here");
  check((await footerText()).includes("Partida sem conexão não vale rating."), "unrated");
  await p.unroute("**/api/games");
  const end = await progress();
  check(end.progress.games.played === 0 && end.progress.games.current === null && end.progress.games.rating === 800, "and the account never heard of it");

  console.log(`problems: ${problems.length ? problems.join(" ; ") : "none"}`);
  console.log("errors", errors.length ? errors : "none");
  await b.close();
  process.exit(problems.length || errors.length ? 1 : 0);
})();
