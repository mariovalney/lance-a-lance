// The famous games: from the home card to the topics, a topic's games and into a game, walking
// the moves with the buttons and the keyboard, the passed pawn's area, a line
// opened and closed by the back button, a reload keeping the move, a game at
// odds starting without its rook, an ending that is not a mate, and an
// unknown game sent back to the list.
//
//   URL=http://127.0.0.1:3111 pnpm e2e:famous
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
  const state = async () => JSON.parse(await p.locator("main[data-famous]").getAttribute("data-famous"));
  const path = () => new URL(p.url()).pathname;
  const walk = async (ply) => {
    await p.keyboard.press("Home");
    for (let i = 0; i < ply; i += 1) await p.keyboard.press("ArrowRight");
  };

  await p.goto(base + "/aprender", { waitUntil: "networkidle" });
  await p.locator('section[aria-label="Partidas famosas"]').getByRole("button", { name: "Ver" }).click();
  await p.locator("[data-famous-topic]").first().waitFor();
  check(path() === "/famosas", `the course card opens the topics (${path()})`);
  const topics = await p.locator("[data-famous-topic]").evaluateAll((els) => els.map((el) => el.getAttribute("data-famous-topic")));
  check(topics.join(",") === "desenvolvimento,armadilhas,xeques,ataque-ao-rei,estrategia", `in the course's order (${topics.join(", ")})`);
  check((await p.locator('[data-famous-topic="xeques"]').textContent()).includes("A Sempre-Viva, Réti x Tartakower e A partida do século"), "each naming its games, in the order they were played");
  await p.screenshot({ path: `${OUT}/famous-topics.png` });

  await p.locator('[data-famous-topic="estrategia"]').click();
  await p.locator("[data-famous-id]").first().waitFor();
  check(path() === "/famosas/estrategia" && (await p.locator("[data-famous-id]").count()) === 2, `a topic lists its games (${path()})`);
  check((await p.locator('[data-famous-id="botvinnik-capablanca-1938"]').textContent()).includes("Torneio AVRO"), "each with its description");
  await p.screenshot({ path: `${OUT}/famous-list.png` });

  await p.locator('[data-famous-id="botvinnik-capablanca-1938"]').click();
  await p.locator("main[data-famous]").waitFor();
  let s = await state();
  check(path() === "/famosas/botvinnik-capablanca-1938" && s.ply === 0 && s.plies === 81, `a game opens on its start (${path()}, ${JSON.stringify(s)})`);
  check((await p.getByRole("link", { name: /Fonte:/ }).count()) === 1, "the start links its source");

  await p.getByRole("button", { name: "Próximo lance" }).click();
  await p.getByRole("button", { name: "Próximo lance" }).click();
  check((await state()).ply === 2, "Próximo lance walks forward");
  check((await p.locator('[data-famous-note="2"]').textContent()).includes("Nf6 (cavalo para f6)"), "and the comment reads the move out");
  await p.getByRole("button", { name: "Lance anterior" }).click();
  check((await state()).ply === 1, "Lance anterior walks back");
  await p.keyboard.press("End");
  check((await state()).ply === 81, "End goes to the last move");
  check((await p.locator('[data-famous-note="81"]').textContent()).includes("Resultado: 1-0"), "which shows the result");

  // 27.fxe6: the passed pawn and the squares in front of it.
  await walk(53);
  check((await state()).ply === 53, "the arrow keys walk the moves");
  const area = await p.locator("[data-area]").count();
  check(area === 6, `27.fxe6 draws the pawn's way to promotion (${area} squares)`);
  await p.screenshot({ path: `${OUT}/famous-passed-pawn.png` });
  await p.reload({ waitUntil: "networkidle" });
  await p.locator("main[data-famous]").waitFor();
  check((await state()).ply === 53, "a reload keeps the move");

  // 33...Kg8, with the mate that 33...Ke8 allowed.
  await walk(66);
  s = await state();
  check(s.ply === 66 && s.lines === 1, `33...Kg8 has a line (${JSON.stringify(s)})`);
  await p.locator('[data-famous-line="0"]').click();
  const dialog = p.locator("[data-line-ply]");
  await dialog.waitFor();
  check((await dialog.textContent()).includes("E se 33...Ke8?"), "the line opens with its own title");
  await p.getByRole("button", { name: "Fim da linha" }).click();
  check((await dialog.getAttribute("data-line-ply")) === "4" && (await dialog.getAttribute("data-line-last")) === "f7d7", "and plays to its mate");
  await p.screenshot({ path: `${OUT}/famous-line.png` });
  await p.goBack();
  await dialog.waitFor({ state: "detached", timeout: 5_000 }).catch(() => undefined);
  check((await dialog.count()) === 0 && path() === "/famosas/botvinnik-capablanca-1938", "the back button closes it and stays on the game");
  check((await state()).ply === 66, "on the same move");

  // Black's game is seen from Black's side, and its windmill has two lines on 17...Be6.
  await p.goto(`${base}/famosas/partida-do-seculo-1956`, { waitUntil: "networkidle" });
  await walk(34);
  s = await state();
  check(s.ply === 34 && s.lines === 2, `17...Be6 has two lines (${JSON.stringify(s)})`);
  check((await p.locator("main[data-famous]").textContent()).includes("Be6 (bispo para e6)"), "with its move read out");

  // Opened by its address, Voltar goes up to its topic, and from there to the topics.
  await p.getByRole("button", { name: "Voltar" }).click();
  await p.locator("[data-famous-id]").first().waitFor();
  check(path() === "/famosas/xeques" && (await p.locator("[data-famous-id]").count()) === 3, `Voltar goes to the game's topic (${path()})`);
  await p.getByRole("button", { name: "Voltar" }).click();
  await p.locator("[data-famous-topic]").first().waitFor();
  check(path() === "/famosas", `and then to the topics (${path()})`);

  // Légal gave a rook: the game starts without the one on a1, and ends in mate.
  await p.goto(`${base}/famosas/legal-1750`, { waitUntil: "networkidle" });
  await p.locator("main[data-famous]").waitFor();
  s = await state();
  check(s.ply === 0 && s.plies === 13, `a game at odds opens on its start (${JSON.stringify(s)})`);
  const rooks = await p.locator('[data-piece="wR"]').count();
  check(rooks === 1 && (await p.locator('[data-square="a1"] [data-piece]').count()) === 0, `without the rook of a1 (${rooks} white rooks)`);
  await p.keyboard.press("End");
  check((await p.locator('[data-famous-note="13"]').textContent()).includes("Nd5#"), "and plays to its mate");

  // Von Bardeleben left the room: the result says how the game ended.
  await p.goto(`${base}/famosas/steinitz-bardeleben-1895`, { waitUntil: "networkidle" });
  await p.locator("main[data-famous]").waitFor();
  await p.keyboard.press("End");
  check((await p.locator('[data-famous-note="49"]').textContent()).includes("Resultado: 1-0. Von Bardeleben perde pelo tempo."), "an ending that is not a mate is told");

  await p.goto(`${base}/famosas/nao-existe`, { waitUntil: "networkidle" });
  await p.locator("[data-famous-topic]").first().waitFor({ timeout: 5_000 }).catch(() => undefined);
  check(path() === "/famosas", `an unknown game goes back to the topics (${path()})`);

  check(errors.length === 0, `no page errors (${errors.join(" | ") || "none"})`);
  console.log(`problems: ${problems.length ? problems.join(" ; ") : "none"}`);
  await b.close();
  process.exit(problems.length ? 1 : 0);
})();
