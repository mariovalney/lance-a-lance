// A game from a position set up on the board ("Montar partida"): the home
// lists Aprender first; the setup offers it beside "Começar"; pieces move
// anywhere by tapping or dragging, leave through the discard area and come
// back from it; the position is checked before it starts; the game shows no
// rating, plays from the set-up position, resumes after a reload and is never
// sent to the server; abandoning asks first, and offers to restart once the
// player has moved; a mate ends it with "Reiniciar" and "Ver análise", which
// analyses it in the browser and keeps it on the device, PGN with its FEN, and
// "Rejogar" there sets up a game from the move picked.
//
//   URL=http://127.0.0.1:3111 pnpm e2e:setup
const { chromium } = require("playwright");
(async () => {
  const { OUT, signedIn } = require("./env.cjs");
  const b = await chromium.launch();
  const { base, ctx } = await signedIn(b);
  const p = await ctx.newPage();
  const errors = [];
  const problems = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const check = (ok, what) => {
    console.log(`${ok ? "ok   " : "FALHA"} ${what}`);
    if (!ok) problems.push(what);
  };
  const game = async () => JSON.parse(await p.locator("main[data-game]").getAttribute("data-game"));
  const tap = async (selector) => {
    await p.locator(selector).first().tap();
    await p.waitForTimeout(80);
  };
  const square = (sq) => `[data-square="${sq}"]`;
  const board = async () => (await game()).setup?.split(" ")[0];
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
  const until = async (pred, tries = 100) => {
    for (let i = 0; i < tries; i++) {
      if (await pred().catch(() => false)) return true;
      await p.waitForTimeout(100);
    }
    return false;
  };
  const start = p.getByRole("button", { name: "Iniciar" });
  const abandon = p.getByRole("button", { name: "Abandonar" }).first();
  const dialog = p.getByRole("dialog");

  await p.goto(base, { waitUntil: "networkidle" });
  const cards = await p.locator("button[aria-label]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  const order = ["Aprender", "Partida contra o computador", "Desafios", "Amistoso"];
  check(JSON.stringify(cards.filter((c) => order.includes(c))) === JSON.stringify(order), `the home lists Aprender, Jogar, Desafios, Amistoso (${cards.join(", ")})`);

  await p.goto(`${base}/partida`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Montar partida" }).click();
  let g = await game();
  check(g.phase === "build" && g.setup === "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1" && g.problem === null, `"Montar partida" opens the board in the initial position (${g.setup})`);
  check((await p.locator("[data-game-rating]").count()) === 0, "with no rating on the header");

  // Tapping a piece and then the discard area takes it off; tapping it there and then a square brings it back.
  await tap(square("e2"));
  await tap("[data-aside-area]");
  check((await board()) === "rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR" && (await p.locator("[data-aside='wP']").count()) === 1, "a piece tapped and then the discard area leaves the board");
  await tap("[data-aside='wP']");
  await tap(square("e4"));
  check((await board()) === "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR" && (await p.locator("[data-aside]").count()) === 0, "and comes back on any square");
  await tap(square("g1"));
  await tap(square("f5"));
  check((await board()) === "rnbqkbnr/pppppppp/8/5N2/4P3/8/PPPP1PPP/RNBQKB1R", `a piece moves anywhere, legal or not (${await board()})`);

  // Dragging: onto a square, and off the board.
  const drag = async (from, to) => {
    const a = await p.locator(square(from)).first().boundingBox();
    const t = typeof to === "string" ? await p.locator(square(to)).first().boundingBox() : to;
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(a.x + a.width / 2 + 10, a.y + a.height / 2 + 10, { steps: 4 });
    await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(150);
  };
  // A finger too, through the browser's own touch events, as a phone sends them.
  const cdp = await ctx.newCDPSession(p);
  const touchDrag = async (fromBox, toBox) => {
    const at = (box, dx = 0) => [{ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(fromBox) });
    for (let i = 1; i <= 4; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(fromBox, i * 4) });
      await p.waitForTimeout(16);
    }
    for (let i = 1; i <= 8; i++) {
      const t = at({ x: fromBox.x + ((toBox.x - fromBox.x) * i) / 8, y: fromBox.y + ((toBox.y - fromBox.y) * i) / 8, width: toBox.width, height: toBox.height });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: t });
      await p.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(200);
  };
  const box = (selector) => p.locator(selector).first().boundingBox();
  await touchDrag(await box(square("b1")), await box("[data-aside-area]"));
  check((await board()) === "rnbqkbnr/pppppppp/8/5N2/4P3/8/PPPP1PPP/R1BQKB1R", `a finger drags a piece off the board (${await board()})`);
  await touchDrag(await box("[data-aside='wN']"), await box(square("c3")));
  check((await board()) === "rnbqkbnr/pppppppp/8/5N2/4P3/2N5/PPPP1PPP/R1BQKB1R" && (await p.locator("[data-aside]").count()) === 0, `and one from the discard area onto a square (${await board()})`);
  await touchDrag(await box(square("c3")), await box(square("b1")));
  check((await board()) === "rnbqkbnr/pppppppp/8/5N2/4P3/8/PPPP1PPP/RNBQKB1R", `and from square to square (${await board()})`);

  await drag("d8", "d4");
  check((await board()) === "rnb1kbnr/pppppppp/8/5N2/3qP3/8/PPPP1PPP/RNBQKB1R", `a piece dragged to a square goes there (${await board()})`);
  await drag("d4", await p.locator("[data-aside-area]").boundingBox());
  check((await board()) === "rnb1kbnr/pppppppp/8/5N2/4P3/8/PPPP1PPP/RNBQKB1R" && (await p.locator("[data-aside='bQ']").count()) === 1, `and one dragged off the board goes to the discard area (${await board()})`);
  await p.screenshot({ path: `${OUT}/setup-board.png` });

  // The position is checked before the game starts.
  await p.getByRole("button", { name: "Só os reis" }).click();
  g = await game();
  check((await board()) === "4k3/8/8/8/8/8/8/4K3" && g.problem === "Não sobram peças para dar xeque-mate." && (await start.isDisabled()), `"Só os reis" leaves the kings, and the game cannot start (${g.problem})`);
  await tap(square("e8"));
  await tap(square("h8"));
  await tap(square("e1"));
  await tap(square("g6"));
  await tap("[data-aside='wQ']");
  await tap(square("h7"));
  g = await game();
  check(g.problem === "O rei preto está em xeque, então as pretas é que começam.", `a check on the side not to move is refused (${g.problem})`);
  await tap(square("h7"));
  await tap(square("a7"));
  g = await game();
  check(g.problem === null && g.setup === "7k/Q7/6K1/8/8/8/8/8 w - - 0 1" && (await start.isEnabled()), `a mate in one for White can start (${g.setup})`);
  await p.screenshot({ path: `${OUT}/setup-ready.png` });

  // The game: no rating, not on the server, from the set-up position.
  await start.click();
  g = await myTurn();
  check(g.phase === "playing" && g.setup === "7k/Q7/6K1/8/8/8/8/8 w - - 0 1" && g.legal.includes("a7a8"), `the game starts from the set-up position (${g.phase})`);
  check((await p.locator("[data-game-rating]").count()) === 0 && (await p.getByText("posição montada").count()) > 0, "with no rating, and the title says the position was set up");
  const open = await (await ctx.request.get(`${base}/api/games/current`)).json();
  check(open.game === null || open.game === undefined, `and the server knows of no game (${JSON.stringify(open).slice(0, 80)})`);

  await abandon.click();
  check((await dialog.getByText("A posição montada não fica salva.").count()) === 1 && (await dialog.getByRole("button", { name: "Reiniciar" }).count()) === 0, "abandoning before moving asks first, with no restart");
  await dialog.getByRole("button", { name: "Continuar jogando" }).click();

  // A move, then a reload: the game resumes on the device.
  await tap(square("a7"));
  await tap(square("b7"));
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 2, `the computer answers from the set-up position (${g.moves} moves)`);
  await p.reload({ waitUntil: "networkidle" });
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 2 && g.setup === "7k/Q7/6K1/8/8/8/8/8 w - - 0 1", `a reload resumes it (${g.phase}, ${g.moves} moves)`);

  await abandon.click();
  check((await dialog.getByRole("button", { name: "Reiniciar" }).count()) === 1, "once the player moved, abandoning offers to restart");
  await p.screenshot({ path: `${OUT}/setup-abandon.png` });
  await dialog.getByRole("button", { name: "Reiniciar" }).click();
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 0 && g.setup === "7k/Q7/6K1/8/8/8/8/8 w - - 0 1", `which starts again from the set-up position (${g.moves} moves)`);

  // A mate ends it, with no rating and a way to play it again.
  await tap(square("a7"));
  await tap(square("a8"));
  g = await myTurn();
  const result = (await p.locator("[role=status]").last().textContent()) ?? "";
  check(g.phase === "over" && /Partida montada não vale rating/.test(result) && (await p.getByRole("button", { name: "Reiniciar" }).count()) === 1, `a mate ends it, unrated (${result.slice(0, 80)})`);
  await p.screenshot({ path: `${OUT}/setup-over.png` });
  await p.getByRole("button", { name: "Reiniciar" }).click();
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 0, "and it restarts from the result");

  // A longer mate this time (Qb6, Kg8 forced, Qb8#), then its analysis, on the device.
  const FEN = "7k/Q7/6K1/8/8/8/8/8 w - - 0 1";
  await tap(square("a7"));
  await tap(square("b6"));
  g = await myTurn();
  await tap(square("b6"));
  await tap(square("b8"));
  g = await myTurn();
  check(g.phase === "over" && g.moves === 3, `the second game ends in mate (${g.moves} moves)`);
  await p.getByRole("button", { name: "Ver análise" }).click();
  check(await until(async () => (await game()).phase === "review"), "the result offers the analysis");
  check(await until(async () => (await game()).analysis === "done", 300), "which runs in the browser");
  let r = await game();
  check(/^local-/.test(r.id) && r.setup === FEN && (await p.locator("[data-game-rating]").count()) === 0, `on the local game, from its position, with no rating (${r.id})`);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  await p.getByRole("button", { name: "Copiar PGN" }).click();
  await until(async () => (await p.locator("[data-exported]").count()) > 0);
  const pgn = await p.evaluate(() => navigator.clipboard.readText());
  check(pgn.includes(`[SetUp "1"]\n[FEN "${FEN}"]`) && /\n1\. Qb6 .*Kg8 .*2\. Qb8# 1-0/s.test(pgn), `the PGN starts from the FEN (${pgn.split("\n\n")[1]?.slice(0, 120)})`);
  await p.reload({ waitUntil: "networkidle" });
  check(
    await until(async () => {
      const again = await game();
      return again.phase === "review" && again.id === r.id && again.analysis === "done";
    }),
    "a reload keeps the review and its analysis on the device",
  );
  await p.screenshot({ path: `${OUT}/setup-review.png` });

  // "Rejogar" after Black's reply sets up a game from there.
  await p.getByRole("button", { name: "Lance anterior" }).click();
  await p.getByRole("button", { name: "Rejogar" }).click();
  check((await dialog.getByText("Fica só neste aparelho e não vale rating.").count()) === 1, "Rejogar says the game stays on the device");
  await dialog.getByRole("button", { name: "Começar" }).click();
  g = await myTurn();
  check(g.phase === "playing" && g.moves === 0 && g.setup === "6k1/8/1Q4K1/8/8/8/8/8 w - - 2 2" && g.legal.includes("b6b8"), `and starts a game set up after 1... Kg8 (${g.setup})`);
  const row = await p.locator("[aria-label='Lances da partida'] li").count();
  check(row === 0, "with no moves of its own yet");

  // Abandoning goes back to the setup and leaves nothing behind.
  await abandon.click();
  check((await dialog.getByRole("button", { name: "Reiniciar" }).count()) === 0, "before a move, its abandon dialog offers no restart");
  await dialog.getByRole("button", { name: "Abandonar" }).click();
  g = await game();
  check(g.phase === "setup", `abandoning goes back to the setup (${g.phase})`);
  const progress = await (await ctx.request.get(`${base}/api/progress`)).json();
  check(progress.progress.games.played === 0 && progress.progress.games.current === null, "and the account never heard of the games");
  await p.reload({ waitUntil: "networkidle" });
  check((await game()).phase === "setup", "nor does the device after a reload");

  // Black first: the computer moves, and the list starts with "1. …".
  await p.getByRole("button", { name: "Montar partida" }).click();
  await p.getByRole("button", { name: "Posição inicial" }).click();
  await p.locator("[data-turn='b']").click();
  await start.click();
  g = await myTurn();
  const first = await p.locator("[aria-label='Lances da partida'] li").first().textContent();
  check(g.phase === "playing" && g.moves === 1 && g.setup.includes(" b KQkq ") && /^1\.…/.test(first), `with Black first the computer opens (${first})`);

  check(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`problems: ${problems.length ? problems.join("; ") : "none"}`);
  await b.close();
  process.exit(problems.length ? 1 : 0);
})();
