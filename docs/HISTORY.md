# Lance a Lance: history, method and decisions

A handover document. It records what was asked for, what was built, how and why, and what comes next. It was written while moving the project out of a Claude session (Cowork) into a repository that would carry on in Claude Code.

Lesson titles, interface copy and the chess vocabulary stay in Portuguese throughout: they are the product.

## Contents

1. [Summary](#1-summary)
2. [The original request and Mário's decisions](#2-the-original-request-and-mários-decisions)
3. [Timeline](#3-timeline)
4. [Method](#4-method)
5. [Architecture and technical decisions](#5-architecture-and-technical-decisions)
6. [Curriculum](#6-curriculum)
7. [Data, sources and licences](#7-data-sources-and-licences)
8. [Problems hit, and how they were solved](#8-problems-hit-and-how-they-were-solved)
9. [Still open](#9-still-open)
10. [The PWA, the server and the accounts](#10-the-pwa-the-server-and-the-accounts)
11. [Retiring the artifact](#11-retiring-the-artifact)
12. [The app behind the account](#12-the-app-behind-the-account)
13. [Signing in with Google](#13-signing-in-with-google)
14. [The admin, and only the addresses the app answers](#14-the-admin-and-only-the-addresses-the-app-answers)
15. [Games against the computer, and the links on Android](#15-games-against-the-computer-and-the-links-on-android)
16. [Leaving the Artifact's data shape](#16-leaving-the-artifacts-data-shape)

## 1. Summary

- **Product:** a chess course from nothing to intermediate, in Brazilian Portuguese, aimed at the phone.
- **Content:** 12 modules and 85 short lessons, every one with interactive exercises on the board.
- **Progress:** XP, levels named after pieces, stars per lesson, personal records, and a list of mistakes to review.
- **Puzzle trainer:** separate from the lessons, with 5,353 real Lichess puzzles (CC0), a personal rating, filters by theme and opening, and a full paginated history.
- **Games:** against Stockfish in the browser, levels 400 to 2400, with a game rating of its own (section 15).
- **Form:** an installable PWA served by a Node app with Postgres, with accounts, cross-device sync and password reset by email (section 10). It began as a claude.ai Artifact; that build has been removed (section 11).
- **Next:** deploy to Easypanel at `lance-a-lance.amestris.cloud`, create the account and import the progress.

## 2. The original request and Mário's decisions

The opening request, in short:

> An artifact for studying chess. Every lesson from the basics up. Progress tracking. Everything with examples and activities. Plain language. Learn openings, and what to think about at each moment. A home screen built for mobile, using a chess framework for the board and a UI framework, all in components. Build the first lesson to test lessons and scoring. Plan first.

Decisions he made that still hold:

| Topic | Decision |
|---|---|
| Where progress is saved | In the Artifact database (syncs across devices inside claude.ai) |
| Notation | International standard (SAN, English letters), always with the Portuguese reading in parentheses. E.g. `Nf3 (cavalo para f3)` |
| Lesson length | Very short. He would rather do several in a row than read a lot |
| Repetition | Lessons can be replayed and carry several examples, drawn fresh each time |
| Content basis | Free courses and openly licensed material |
| Board | Close to chess.com (where he plays), but in the app's **blue** tone. The chess.com green was tried and rejected |
| Coordinates | Outside the board by default (can be moved inside in the settings) |
| Sound | With sound effects (can be switched off) |
| Auto-advance | None. Inside a lesson it was 1.5 s after each correct answer until December 2026, when Mário asked for it to go: every answer waits for "Continuar" |
| Lesson order | Free. Any lesson at any time. The first unplayed one shows as "Próxima sugerida" |
| Day streak | Removed from the interface. He does not want that system |
| Puzzles | As Lichess has them: same data, themes, openings and post-solve information |
| Trainer counter | Just "N resolvidos", no "N/M" |
| Trainer history | Every attempt, paginated |
| Solving after a mistake | Counts as unsolved for the rating, like Lichess |
| Releases | One published version per module, not per task |

## 3. Timeline

All of it happened in September 2026, in one long session (with context summaries along the way).

1. **The plan.** An 11-module curriculum, the stack (React, shadcn/ui, react-chessboard, chess.js), a data-driven lesson engine and a scoring system.
2. **Research into free material.** The FIDE laws in Portuguese, the CAp-UERJ ebook (CC BY 4.0), the topic order from Lichess Learn and Practice, Capablanca's *Chess Fundamentals* (public domain), and the Lichess puzzle database and opening names (CC0).
3. **Versions 1 and 2:** the home screen, lesson 1.1 ("Colunas, fileiras e casas") and the first adjustments. Mário approved lesson 1 ("está ótima").
4. **A chess.com style board:** coordinates always visible. The green tone was tried, then he asked for the blue back.
5. **Auto-advance between lessons:** 5 s at first, then 3 s.
6. **One task per module:** one task and one published version per module. Modules 1 to 10 became versions 3 to 12.
7. **Coordinates outside the board, and sound:** the sounds are synthesized with Web Audio, with no audio files.
8. **Auto-advance inside a lesson:**
   - He clarified that he wanted the advance after each correct answer within a lesson.
   - Where it landed: 1.5 s inside a lesson, any touch pauses it, nothing between lessons.
9. **A standalone puzzle trainer:** its own menu, a personal rating (explained to him as Elo) and filters.
10. **Trainer adjustments:**
    - The "Ainda não" banner closes itself (2.5 s).
    - No auto-advance in the trainer.
    - Puzzles rebuilt to match Lichess: 73 themes, 86 openings, links to the original puzzle and game.
    - A "Refazer" button, which opens in practice mode and leaves the rating alone.
    - At his request, his trainer data was wiped from the database. The lesson XP was kept.
11. **Version 13:**
    - Module 11 (Endgames).
    - Lessons unlocked (no ordering gate).
    - The day streak removed from the home.
    - The "N resolvidos" counter.
    - A full paginated history with three states: solved, with a mistake, solution seen.
12. **Version 14:**
    - Lessons 4.4 "Símbolos e avaliações" and 4.5 "Placar e lances ambíguos". He asked for a 4.4 with everything in it, and the content was split in two to keep the lessons short.
    - The home's puzzle card also got "N resolvidos".
    - The Portuguese reading started saying where the piece comes from on ambiguous moves: `Nbd2 (cavalo da coluna b para d2)`.
13. **A screenshot of lesson 4.2 with no comment.** He asked that nothing be touched. See section 9.
14. **PWA:**
    - An effort estimate (section 10).
    - The decision to move the code into a repository and carry on in Claude Code.
    - This document, `CLAUDE.md`, the test scripts and the data scripts entered the repository at this point.

## 4. Method

### 4.1 Research before building

The content was written from the free sources in section 7, with the teaching order drawn from Lichess Learn (board, pieces, rules, notation, basic mates, tactics, openings, middlegame, endgames). The Portuguese terms follow ordinary Brazilian usage ("cravada", "espeto", "garfo", "afogamento"). The Portuguese names of the chess.com move classifications ("capivarada", "chance perdida") were checked against chess.com's own pages.

### 4.2 Content as data, not as fixed screens

- Each lesson is a `LessonDef` with a `build()` that assembles a fresh list of screens on every run.
- Examples are drawn from generators:
  - valid random positions;
  - mirrored variants (files swapped) or colour-flipped ones;
  - puzzle pools.
- That is why replaying a lesson shows different positions, as Mário asked.
- There are 9 screen kinds: `explain`, `tap`, `tapAll`, `choice`, `drill`, `move`, `path`, `sequence`, `play`.
- New content almost never needs a new component.

### 4.3 Automatic validation of all the content

`scripts/validate-content.ts` (with `validate-moves.ts`) builds every lesson tens or hundreds of times and checks:

- **Positions:**
  - Every FEN is legal.
  - The side not to move cannot be in check: chess.js accepts that, and it produced moves like `Rxc8#` capturing the king.
- **Solutions:** the declared solutions are legal moves and pass the screen's `accept` function.
- **Paths:** the path exercises have a solution, with the minimum number of moves computed.
- **Sequences:** the forced lines are legal from start to finish.
- **Mates:** "mate in N" is proved by search (`forcedMate`), not merely declared.
- **Trainer:** every trainer puzzle replays under chess.js.

There were also one-off brute-force checks. For example, `scripts/check-square.ts` compared 450 answers of the square rule against the real search, with 0 disagreements.

### 4.4 End to end tests at phone size

- **Tool:** Playwright with Chromium at iPhone size (390 x 844, touch).
- **Walkthrough:** `walkthrough.cjs` plays the lessons from start to finish.
  - It reads each screen's answer from the `data-solution` attribute on `<main>`.
  - It gets one answer wrong on purpose per lesson, to exercise the error feedback.
  - It solves the "play until mate" screens with a mate-in-1 and mate-in-2 search.
  - It records the final percentage of each lesson.
- **Focused checks:** the other scripts cover the trainer, the paginated history, a lesson waiting for "Continuar" (`e2e:auto`) and the home.
- **Screenshots:** for reviewing the look (`SHOTS=1`), including dark mode (`SCHEME=dark`).

### 4.5 Delivery cycle

For each module:

1. Write the lessons.
2. Validate with many builds (a high `RUNS`).
3. Run the walkthrough.
4. Review the screenshots.
5. Publish a version of the Artifact.

Interface changes asked for along the way shipped with the following version.

### 4.6 Writing style

- Short sentences, conversational, one idea per screen.
- Every move appears as SAN followed by the Portuguese reading, generated by code (`describeMove`/`readMove`), never written by hand.
- Automatic number and gender agreement (`countText`). That put an end to mistakes like "São 1".
- No em dashes and no emoji (Mário's preference).

## 5. Architecture and technical decisions

### 5.1 Stack

| Layer | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript + Vite 8 | Standard, fast, typed |
| Components | shadcn/ui (Radix) + Tailwind 3.4 + lucide-react | His request: a UI framework, so the interface would not go wrong |
| Board | react-chessboard 5.12.1 | His request: a chess framework. The `options` API, `squareRenderer`, drag and tap |
| Rules | chess.js 1.4.0 | Legal moves, SAN, FEN. `skipValidation` for teaching diagrams |
| Bundling | vite-plugin-singlefile | The Artifact needed a single HTML file. Removed with the artifact, see section 11; the build is now vite-plugin-pwa |

### 5.2 Lesson engine

- **`LessonPlayer`:** walks the screens, adds up points and records the mistakes for the result screen ("Para revisar").
- **`StepLayout`:** the shared layout. It exposes `data-solution` for the tests.
- **`FeedbackBar`:**
  - The right and wrong bar.
  - On a correct answer it shows the "Continuar" button with a 1.5 s countdown (`AUTO_STEP_MS`). A touch anywhere outside the button pauses it.
  - The wrong banner with no action closes itself after 2.5 s (`WRONG_BANNER_MS`).
- **Board (`Board`, `MoveBoard`):** tap-tap or drag, promotion choice, arrows, marks, the last move highlighted, and coordinates inside or outside.
- **The opponent on `play` screens:** a simple defensive policy (`lib/chess/defender.ts`) answers the student's moves.

### 5.3 Scoring

| Rule | Value |
|---|---|
| Right on the 1st, 2nd, or 3rd try onwards | 10, 5 or 2 points |
| "Tap them all" | 10 minus 3 per wrong tap (minimum 2) |
| Stars | 3 from 90%, 2 from 70%, 1 below that |
| Levels | level n starts at 50·n·(n−1) XP (0, 100, 300, 600, 1000...) |
| Level names | Peão (1-2), Cavalo (3-4), Bispo (5-6), Torre (7-8), Dama (9-10), Rei (11+) |
| Records | per timed exercise (e.g. coordinates in 30 s) |

The day streak is still computed in the state (`streak`), but no longer appears in the interface.

### 5.4 The trainer rating

- **Formula:** simplified Elo. Lichess uses Glicko-2 for puzzles, but Elo was chosen because it is easy to explain and enough for personal use.
- **Start and adjustment:** it starts at 800, with K = 40 for the first 10 puzzles (a provisional rating, shown with a "?") and K = 20 after that. The floor is 100.
- **Result:** only a clean solve counts as a win. One mistake, or seeing the solution, counts as a loss.
- **XP:** 10 for a clean puzzle, 3 with a mistake, 0 for seeing the solution.
- **Practice mode:** "Refazer" and puzzles opened from the history do not move the rating.
- **Picking the next puzzle:** close to the current rating, with a window growing 75 points at a time until there are options. It avoids recently seen ones and respects the theme or opening filter.

### 5.5 Persistence

Superseded: progress is rows in Postgres, scored by the server (section 16). What follows is how it worked until then.

- **State (`ProgressState`, `version: 1`):** XP, lessons, run history, records, trainer statistics and `updatedAt`.
- **Inside claude.ai** (historical, see section 11):
  - The `progress/<userId>` document lived in the Artifact database (the `db` and `user` capabilities).
  - There was always a copy in `localStorage` (`lance-a-lance:progress:v1`).
  - On open, the copy with the newer `updatedAt` won.
- **Outside claude.ai:** `window.claude` did not exist, so the app used `localStorage` alone.
- **Trainer history:**
  - A log in chunks of 100 (`puzzlelog/<userId>_<chunk>` in the database and `lance-a-lance:puzzlelog:v1:<chunk>` in the browser).
  - Each entry has the id, the status (`ok`, `erro`, `solucao`), the rating change, the rating after, the puzzle rating and the time.
  - A page is read on demand, newest to oldest.
- **Settings:** `lance-a-lance:settings:v1` holds the coordinates, the sound and the last trainer filter.
- **`RemoteStore`:** the interface in `storage.ts` isolates the backend. A new backend (section 10) implements `load`, `save`, `loadLog` and `saveLog`.

### 5.6 Trainer data (`src/content/data/trainer.json`)

The `themes` and `openings` lists, and `puzzles` with short field names to keep the size down:

| Field | Meaning |
|---|---|
| `i` | the puzzle's Lichess id |
| `f` | the FEN after the opponent move that sets the puzzle up |
| `l` | that opponent move (UCI), shown as the last move |
| `m` | the solution, starting with the student (UCI separated by spaces) |
| `r` | the puzzle's rating |
| `t` | theme indices |
| `x` | 1 if it ends in mate |
| `g` | the game's path on lichess.org |
| `o` | the opening index, or -1 |

### 5.7 Size

The published HTML was about 1.5 MB, most of it the puzzles.

## 6. Curriculum

| Module | Lessons |
|---|---|
| 1. O tabuleiro | 1.1 Colunas, fileiras e casas · 1.2 Cores e diagonais · 1.3 A posição inicial · 1.4 Jogando de pretas · 1.5 Desafio: coordenadas contra o relógio |
| 2. Como as peças andam | Torre · Bispo · Dama · Rei · Cavalo · Peão |
| 3. Regras essenciais | Capturar e proteger · Xeque e como sair dele · Xeque-mate · Afogamento · Roque · Promoção · En passant |
| 4. Valor das peças e notação | Quanto vale cada peça · Trocas boas e ruins · Lendo e escrevendo lances · Símbolos e avaliações · Placar e lances ambíguos |
| 5. Primeiros mates | Mate em 1 · Mate do corredor · Dama e rei contra rei · Duas torres contra rei · Torre e rei contra rei · Mate pastor e como se defender |
| 6. Como pensar a cada lance | O que o adversário ameaça? · Xeques, capturas e ameaças · Peças soltas · O checklist completo |
| 7. Princípios de abertura | Controle o centro · Desenvolva as peças · Rei seguro com o roque · Erros comuns e armadilhas |
| 8. Táticas | Garfo · Cravada · Espeto · Ataque descoberto · Xeque duplo · Remoção do defensor · Desvio · Atração · Peça presa · Lance intermediário · Ataque em raio X · Interferência · Liberação |
| 9. Aberturas | Italiana · Espanhola · Escocesa · Gambito do Rei · Com pretas contra 1.e4 · Petrov · Siciliana · Najdorf e Dragão · Francesa · Caro-Kann · Escandinava · Gambito da Dama · Com pretas contra 1.d4 · Eslava · London · Índia do Rei · Nimzo-Índia · Grünfeld · Holandesa · Inglesa |
| 10. Meio-jogo | Estrutura de peões · Colunas abertas · Casas fortes · Peça boa e peça ruim · Montando um plano |
| 11. Finais | Regra do quadrado · Oposição · Rei e peão contra rei · Posição de Lucena · Posição de Philidor |
| 12. Uma partida passo a passo | As fases da partida · Qual é a ideia? · Avaliar a posição · Uma partida do começo ao fim · Jogando online |

Each lesson's summary lives in `src/content/lessons/*` and shows on the home screen.

## 7. Data, sources and licences

### Sources

- [FIDE Laws of Chess, official Portuguese translation](https://arbiters.fide.com/wp-content/uploads/Publications/VariousContributions/20230101-FIDE_Laws_2023-POR.pdf)
- [Xadrez e Educação Física, a CAp-UERJ ebook (CC BY 4.0)](https://www.ppgeb.cap.uerj.br/wp-content/uploads/2021/08/2020Matheus-eBook-Xadrez.pdf)
- [Lichess Learn and Practice](https://lichess.org/practice) (the topic order)
- [Chess Fundamentals, Capablanca (public domain)](https://www.gutenberg.org/ebooks/33870)
- [The Lichess puzzle database (CC0)](https://database.lichess.org/#puzzles)
- [Lichess opening names (CC0)](https://github.com/lichess-org/chess-openings)
- [chess.com move classification](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) and [annotation symbols](https://en.wikipedia.org/wiki/Chess_annotation_symbols) (lesson 4.4)
- [Stockfish.js (GPL-3.0)](https://github.com/nmrugg/stockfish.js), the engine behind the games (section 15). Its licence text ships next to it in `public/engine/COPYING.txt`, and the repository is public, which is what the GPL asks of a site that serves it.

The lesson texts are original, written from those sources. If the site goes public, the credits on the home screen have to stay there (a CC BY 4.0 requirement).

### Regenerating the data

The raw Lichess files are not committed (the `data/` folder is ignored). To rebuild them:

```bash
mkdir -p data && curl -sL https://database.lichess.org/lichess_db_puzzle.csv.zst | python3 scripts/data/filter_trainer_puzzles.py data/puzzles_all.json && npx tsx scripts/curate-trainer.ts
```

```bash
mkdir -p data && curl -sL https://database.lichess.org/lichess_db_puzzle.csv.zst | python3 scripts/data/filter_lesson_puzzles.py data/puzzles_raw.json && npx tsx scripts/curate-puzzles.ts && npx tsx scripts/curate-tactics.ts
```

- **What the filters do:**
  - Read the compressed CSV as a stream (Python with `zstandard`). The file has millions of rows.
  - Filter by rating, popularity and number of moves.
  - Guarantee coverage across rating bands and themes.
- **What the `curate-*` scripts do:** validate every puzzle with chess.js and write the JSON into `src/content/data/`.
- **Lesson mates:** `mates.json` is generated by `scripts/gen-mates.ts`.

## 8. Problems hit, and how they were solved

| Problem | Fix |
|---|---|
| The square colour formula was inverted (a1 light) | `(file + 1 + rank) % 2 === 1` |
| chess.js accepts a position with the side not to move in check, and produced "mates" that captured the king | `isLegalPosition` also tests with the turn flipped. `mates.json` was regenerated |
| Generating path exercises was slow (1.4 s) | Targets by random walk, and a fast solver of our own (`solvePath`) |
| The "safe capture" generator was wrong | The check now uses the position after the capture |
| Risk of advancing twice when a touch and the countdown coincided | A `ref` latch (fires once) |
| "Responda de cabeça" appeared on questions with no board | It only appears when the board is hidden until you answer |
| Phrases like "São 1." | `countText(n, gender)` |
| The Hugging Face API filter was no good for the puzzles | Streaming the official Lichess dump instead |
| The "Ainda não" banner would not close | It closes itself after 2.5 s |
| The trainer history kept only 40 entries | A log in chunks of 100, paginated, with no limit |
| `Nbd2` read as just "cavalo para d2" | `readMove` now includes the origin (file, rank or square) |

Lessons worth carrying forward:

- Validate everything in code before looking at the screen. Almost every content bug was caught by the validator, not by the visual tests.
- Test at phone size with touch. The auto-advance and the self-closing banners only behaved correctly there.
- Mário prefers small, reversible changes and gives feedback fast. Several decisions were tried and reverted (the green board, advancing between lessons, the day streak).

## 9. Still open

- **The screenshot of lesson 4.2 ("Trocas boas e ruins").** He later said it was a screenshot of no importance. Closed.
- **The day streak:** still computed in the state, never shown. It can be dropped from the code or kept for later.
- **Legacy fields:** `history` inside `puzzles` is no longer written (the chunked log replaced it).
- **The `soon` status ("Em breve")** exists in the code, but no lesson uses it any more.
Settled since:

- **Lint:** `pnpm lint` used to pass with about 20 warnings. It now passes with none. `src/components/ui` stopped being linted, being generated shadcn/ui.
- **Password reset:** it exists, by email. See section 10.
- **Google sign-in:** built. See section 13.

## 10. The PWA, the server and the accounts

Built in September 2026, in Claude Code, after the project came out of the Cowork session and into the repository.

The original plan had two phases: first a PWA with progress on the device only, then sign-in. Mário redrew the line, and rightly: phase A would deploy everything, Postgres included, and phase B would be sign-in alone. He then decided that if it could be done with sign-in from the start, better to do it in one go. It became a single delivery.

### Why it is shaped this way

| Decision | Reason |
|---|---|
| One container, Node serving `dist` and the API | No CORS, no nginx, no domain variable. Easypanel puts TLS in front |
| Email and password, session in an `httpOnly` cookie | No SMTP and no OAuth app needed. The only external dependency is Postgres |
| Hashing with the `scrypt` in `node:crypto` | Nothing native to compile in the image |
| Migrations as SQL, in an ordered list in `server/src/migrations.ts` | No ORM. The whole schema fits in one file, and there are no `.sql` files to copy alongside the build |
| Signup closed by `SIGNUP_ENABLED`, but open while there are no users | The URL is public. He deploys, claims his account, and signup closes itself. Section 14 replaced the variable with the admin page |
| No `SESSION_SECRET` | The cookie carries an opaque token, not the session state. There is nothing to sign. In exchange for one lookup per request it gives immediate revocation, which is used on sign-out and on a password change |
| Elo, cookie and chunks kept as they were | His real progress lives in those keys and those shapes |

### What was built

1. **Two build targets.** `vite.config.ts` took a mode. The default stayed the Artifact single file; `--mode pwa` produced a normal build with `vite-plugin-pwa`. The `virtual:fonts` alias decided whether the build shipped the fonts or left them to Google Fonts, and a small plugin stripped the CDN markup out of the PWA's `index.html`. (The artifact half is gone, see section 11.)
2. **Local fonts.** `src/styles/fonts.css` declares the three families under their plain names, latin subset only, from `@fontsource-variable`. Bricolage uses the `opsz` cut, which carries the same two axes the CDN link asked for, so the lettering does not change, at 77 KB instead of 132 KB.
3. **Icon, manifest and service worker.** The knight is the same piece the boards draw, from react-chessboard (MIT), on the app's dark background. The SVGs live in `assets/` and `scripts/gen-icons.mjs` rasterizes them with the Chromium the tests already use. Everything is precached: the lessons and the 5,353 puzzles are in the bundle and the sounds are synthesized, so the app works with no network. A new version is activated while the app sits in the background, never mid-lesson.
4. **Installing.** A button where the browser offers a prompt, and a screen explaining Share and Add to Home Screen on the iPhone, where Safari has no prompt.
5. **Server.** Hono on Node, in `server/`. Four tables: `users`, `sessions`, `progress`, `puzzle_log`. The migrations run at boot, in a transaction and behind an advisory lock. Passwords use scrypt; sessions are opaque tokens stored only as a SHA-256 hash, in a 400-day cookie. A wrong sign-in is limited to 10 attempts per address and email per 10 minutes.
6. **Client.** `connectRemote(signedIn)` picks the store: the API when signed in, and nothing otherwise, in which case the app runs on `localStorage` alone. `AuthProvider` tells "there is no API behind this page" apart from "nobody is signed in", and the account section disappears entirely in the first case.
7. **Export and import.** The whole progress as one JSON file, in the settings. It is how the version 14 artifact progress reached the installed app. The app also asks for `navigator.storage.persist()`.
8. **Password reset.** By email, with nodemailer. The token lives in `password_resets`, stored only as a hash, valid for 30 minutes and good once. Spending it changes the password and deletes every session of the account, in the same transaction. `/api/auth/forgot` answers the same whether or not the account exists, so it cannot become a way to find out who is registered. Without `SMTP_HOST` the whole feature turns itself off, interface included, rather than appearing and failing.
9. **Deploy.** The `Dockerfile` puts both halves into one image, to run on Easypanel as an app service. The container is stateless: it needs no volume.

### CI

Decided with Mário: it runs on pull requests and on pushes to `main`, never on a working branch. It covers typecheck, lint, the validation of every lesson, both builds and every browser check but one, with a real Postgres and a real mail sink where they are needed.

The walkthrough stays out, taking about twelve minutes, which is too expensive for every pull request. It has its own workflow, triggered by hand when a change is big enough to deserve it. Validation in code already catches almost every content bug without opening a browser, which is the argument for the split.

### How progress merges

This is how it worked while the app could be used without an account. Section 12 replaced it.

The rule is the one from before: the copy with the newer `updatedAt` wins. In practice:

- Signing in on a device that already has progress, to an empty account, pushes the progress up to the account.
- Signing in on an empty device pulls the account's progress down.
- Signing out keeps the local copy. Nothing is deleted.

One detail that only showed up under test: the progress document does not carry the puzzle history, which lives in documents of its own. Without handling that, signing in on a device that had already played left its history behind. The chunks are now reconciled on connect, one at a time, in the background.

### What is deliberately missing

- Sign-in is for one person, by design. There are no invitations, roles or administration.
- There is no `SESSION_SECRET`, and there should not be: nothing is signed.
- A progress write is last-one-wins, as the Artifact database was. Because a read reconciles by `updatedAt`, two devices at once sort themselves out on the next open.

### References

- [Revisiting Chrome's installability criteria](https://developer.chrome.com/blog/update-install-criteria)
- [Making PWAs installable (MDN)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- [Web app manifest (web.dev)](https://web.dev/learn/pwa/web-app-manifest)
- [WebKit: the 7 day rule and home screen apps](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)
- [Maskable icons (web.dev)](https://web.dev/articles/maskable-icon)

## 11. Retiring the artifact

The Artifact was the original form, and the reason behind several of the project's decisions: the single HTML file, `vite-plugin-singlefile`, the fonts coming from Google Fonts, the Artifact's own database, and the tests running over a `file://` page. In September 2026 Mário decided to retire it, and the build left the repository.

What went: `build:artifact`, `scripts/to-artifact.mjs`, `vite-plugin-singlefile`, the mode switch in `vite.config.ts`, the `virtual:fonts` alias with its `fonts-cdn.css`, the CDN font links in `index.html`, `claude-runtime.d.ts`, the Artifact branch of `connectRemote`, the `window.claude` checks and the `e2e:artifact` test.

The part that took the work was none of those: the E2E tests opened a single HTML file over `file://`, and `file://` has no origin, so no service worker, no per-site `localStorage` and no working `fetch`. They all moved onto `dist/` served over HTTP, by a small server in `tests/e2e/env.cjs` that each script starts for itself.

The progress that lived in the Artifact database (993 XP, 10 lessons, a rating of 1017 and 10 history rows) was pulled out by a Claude on claude.ai, which read the database and assembled the JSON in the shape the importer expects. The first 7 history rows did not exist: they are puzzles played before the chunked log existed, and were never written. That is why the counter said 17 played while the list showed 10, in the Artifact and in the app. On import the counters were recomputed from the 10 rows that survived, starting from the ordinary 800, so the history has no hole in it.

## 12. The app behind the account

In September 2026, after a session where the badge said "Neste aparelho" and the progress was still on screen after signing out, Mário asked two things in a row: make signing in mandatory, and, once that was settled, stop keeping a copy in the browser at all when there is a database.

The badge went first. It had five states and two of them printed the same words, so it said "Neste aparelho" both for "you are not signed in" and for "the cloud refused a write". Neither is something the reader can act on, and with an account always required the first one stops existing. There is no badge now: a failed write is caught by the next one or by the load on the next boot.

Then the browser copy. It was the app's memory before there were accounts, and it stayed on as a mirror afterwards, which made two problems:

- On a browser two people share, the copy had no owner. Whoever signed in next found it, and because the reconcile compared `updatedAt`, one person's XP could be pushed into another person's account.
- It made the account the second source of truth instead of the only one.

The first version of the fix tagged the copy with the account that owned it. Mário went further: with a database, the browser keeps nothing. So `ProgressProvider` only writes to `localStorage` when the page has no API behind it, which is the static host the browser checks serve. Behind an account, what would be the browser's copy is a `Map` in memory, thrown away with the tab, and the puzzle log pages come from the account.

That leaves one thing to get right. A dead `fetch` means two opposite things: on a static host there is no API to reach and progress is in the browser, while on the real site it means the phone is offline and there is nothing here to show. They cannot be told apart at the moment of failure, so the app remembers, in `lance-a-lance:api:v1`, that this origin answered JSON once. After that a dead fetch is `ApiOffline` and the app says "Sem conexão" with a way to try again, instead of opening an empty course that looks like lost progress. Before that, and it can only be before the first successful load, it is `ApiUnavailable` and the browser is the store.

The cost is the offline promise, and it was accepted knowingly: an installed app with no network now opens on the offline screen rather than on the cached course. The alternative kept a copy in the browser, which is exactly what was being removed.

Signing out clears whatever progress keys the browser still holds. Nothing is written there while an account is open, so what it finds is a copy from before this change, and leaving the app leaves nothing behind. Sound and board coordinates stay: they are the device's, not the account's.

## 13. Signing in with Google

A second way in, beside email and password, on the same `sessions` table. The variables and the callback had been decided long before: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `https://lance-a-lance.amestris.cloud/api/auth/google/callback`.

### The shape

The ordinary authorization code flow, with the app as a confidential client: `/api/auth/google` redirects to Google, `/api/auth/google/callback` does the rest server side, where the client secret is. Nothing about the identity is decided in the browser.

The `state` is a random value in a short lived `httpOnly` cookie, compared against the `state` Google echoes back. That is the double-submit cookie pattern, and it is here for the same reason there is no `SESSION_SECRET`: nothing needs to be signed, so no secret needs to be kept. A callback whose `state` is missing or different is refused before anything is looked up.

The identity is read from the userinfo endpoint rather than from the id token. It costs one more request to Google and saves verifying a signature against a key set that rotates, which is the part that fails quietly months later. The three Google URLs are configurable, which is what lets the test drive a fake Google; production never sets them.

### Linking, and why it is gated on `email_verified`

An account that already holds the address is reused, never duplicated. The owner has one account with all his progress in it, and the app has no way to merge two.

But linking only happens when Google reports the address as verified. Without that rule, anyone who can make a Google account claiming an address would be handed the account that holds it here. That is the whole attack, and it is cheap: the refusal is worth more than the convenience. An unverified email is refused outright, and nothing is created for it.

So the callback has four cases, in order: a known identity signs its user in; a new identity with a verified email that matches an account links to it; a new identity with a verified email and no account creates one, if signing up is open at all; an unverified email is refused. Section 14 closed that third case down to the very first account. Every refusal lands back on the sign in screen with a sentence in Portuguese, through `/?erro=<code>`, rather than on a JSON error page.

### The schema

`users.password` became nullable, because an account made through Google has none. The code had to match: verifying a password against a null is false, not a crash.

The subject went into `user_identities (user_id, provider, subject)`, keyed on `(provider, subject)`, rather than a `google_sub` column on `users`. It holds a second provider without another migration, it keeps `users` about the person rather than about how they got in, and it makes "which accounts have Google" a row count instead of a null check.

### Testing it without Google

`tests/e2e/google-sink.cjs` is a fake Google, the same idea as the SMTP sink: authorize, token and userinfo, plus a control endpoint where the test says who the next person to authorize is. No signatures, no TLS. The server points at it through the three URL variables, so no test-only branch exists in the production path.

The test covers a new account, the same identity coming back to it, a verified email linking to a password account with its progress intact, an unverified email refused, a `state` that does not match and one that is missing, and, by starting a second server with no `GOOGLE_CLIENT_ID`, the feature turning itself off with the email form still there.

## 14. The admin, and only the addresses the app answers

Two things on the same evening, once the accounts had a second way in.

### One admin, and accounts by address

The app had no notion of who owns it. The lever was `SIGNUP_ENABLED`, which is a blunt one: on, anybody with the address makes an account; off, nobody does, including the people Mário wants in. He asked for a column on the user, an `/admin` page with the list, and "cadastro de email apenas", creating a person by address alone.

`users.is_admin` is that column, and the first account created is it. The migration promotes the oldest account, which on this deploy is his; on an empty database nothing is promoted and the first account to be created becomes the admin instead. It is the same rule that already let the first signup through with signup closed, so there is no new idea to remember and no `ADMIN_EMAIL` to keep in step with the database.

With that, `SIGNUP_ENABLED` went away. Signing up is now possible only while there are no users at all. Everyone else is liberated at `/admin`, one address at a time, which creates a row in `users` with the address and nothing else: no password, no identity.

That account is already reachable, and this is the part worth keeping in mind, because it is why there is no invitation table and no temporary password. `users.password` became nullable for Google, and the reset link already sets a password on an account that has none. So a liberated address gets in either with Google, if that address is their Google account, or by asking for a password on the sign in screen. Both paths existed; the admin page only decides who may use them. Google refuses an address nobody liberated, for the same reason a password would.

The page shows, per person, how they get in, their XP, the lessons they have finished and when they were last seen, and it can promote, demote and delete. Never itself, in any of the three: the app must never be left without an admin. `isAdmin` opens that page and grants nothing else, so there is still no notion of roles anywhere in the app.

### Only three addresses

Mário noticed that `/dsdsdsds` served the app, as did every other address. That is the ordinary single page application arrangement, and it was wrong here: the app answers three addresses and nothing else, so anything else is a typo or a probe.

`CLIENT_ROUTES` in the server is now the list, and everything else gets `public/404.html` with a 404. The part that is easy to miss is the service worker: with `navigateFallback` alone it answers any navigation with the cached shell, so an installed app would keep showing the app for addresses the server refuses. `navigateFallbackAllowlist` holds the same three. The list therefore lives in three places, and the comment in each names the other two.

## 15. Games against the computer, and the links on Android

In September 2026 Mário asked for a "Jogar partida" card on the home, like the puzzle one, with a rating. In the same conversation he asked why links open inside the app.

### The links stay as they are

He uses Android. Chrome keeps every http(s) link an installed PWA opens in a Custom Tab, whatever the link says: the trovu project tried `target="_blank"`, `intent://` URLs aimed at Chrome (with flags, with an explicit component) and `googlechrome://` on Android 16, and every one stayed in the tab ([trovu#709](https://github.com/trovu/trovu/pull/709)). Only the share sheet left, with one extra tap, which is what the tab's own "Abrir no Chrome" already costs. Nothing was changed.

### The shape

Two ways were on the table: real rated games on Lichess through the Board API, which needs his Lichess account and only allows rapid and slower against people ([Lichess](https://lichess.org/@/lichess/blog/welcome-lichess-boards/XlRW5REA)), or a game against an engine inside the app. He chose the engine.

- **Engine:** Stockfish 19 from Stockfish.js, the lite single-threaded build (about 1.8 MB with its `.wasm`). The multi-threaded builds need cross-origin isolation headers, which get in the way of things like the Google sign in, and the full network is about 99 MB. The two files sit in `public/engine/` as published, not as an npm dependency, because the package carries every build (about 200 MB) into every install. `src/lib/engine/stockfish.ts` speaks UCI to it in a Web Worker and sends the whole line from the start, so the engine sees repetitions.
- **Caching:** the service worker does not precache the engine. It is cached the first time somebody plays (`runtimeCaching`, `CacheFirst`), and the server marks its versioned file names immutable.
- **Levels:** 400 to 2400 in steps of 200 (`src/lib/engine/levels.ts`). From 1400 up the strength is Stockfish's own `UCI_Elo`, which accepts 1320 to 3190 ([Stockfish UCI options](https://github.com/official-stockfish/Stockfish/wiki/UCI-&-Commands)). Below that it cannot be asked to play weaker, so those levels search shallow at `Skill Level 0` and play a random legal move now and then, more often the lower the level. Those five ratings are estimates. The setup screen said so at first; Mário found the note tiresome and it went.
- **Rating:** its own, apart from the puzzles, because solving a tactic and playing a whole game are different skills, and both Lichess and chess.com keep them apart. He chose to start it at 800 rather than at the puzzle rating. Same Elo as the trainer (K 40 for the first 10 games, then 20, floor 100), with a draw worth half. `eloScoreDelta` is the shared formula.
- **What counts:** a game is rated once both sides have moved, as on Lichess. Abandoning after that asks first and counts as a loss. There is no clock and no take-back. XP: 10 for a win, 5 for a draw, 2 for a loss.
- **Data:** at first a `games` field on the progress document. It became a table the same day (section 16).

### What came after, the same day

- **A game survives a reload**, and a reload keeps the screen: the moves are saved after each one (`PUT /api/games/:id/moves`), the screen rebuilds the board from them, and the current screen is kept per tab in `sessionStorage`. The back arrow leaves a game saved; the home card then says "Continuar".
- **Move list** under the board, and **assisted games**: a second, full-strength engine shows the best move as an arrow and in words ("Melhor lance: `Nf3` (cavalo para f3)."). An assisted game is never rated, like a game on Lichess with help. Engine searches run one at a time: Stockfish.js takes a `position` sent during a search at once, and that crashed the WASM ("unreachable").
- **History and review**, like the trainer's: every finished game, paged, and a read-only replay with first, previous, next and last.
- **No "Início" link** after a game, and no "Abaixo de 1400 o nível é aproximado" note: both were noise.
- **The board balanced** in the game screen: with the coordinates outside, the rank numbers push the board right. `Board` takes `balanceCoords`, which mirrors that column on the right and lets both reach half into the page margin.

## 16. Leaving the Artifact's data shape

The games brought it to a head. Progress was still what the claude.ai Artifact's key-value store had allowed: one JSON document per person, the puzzle history in JSON chunks of 100, a copy in localStorage for a page with no API, and every number computed in the browser and sent whole, last write wins. A game did not fit: saving one meant re-sending the whole document on every move, and its history had to be capped. Mário asked to review the whole data structure to work with the database, with no workarounds, and made three calls:

- **No more page without an API.** The database is the only store. The static-host mode existed only so the browser checks could serve `dist/` on its own; they now drive the real server, which CI already had.
- **The server scores.** The app reports facts and shows what the server answers. The rules sit in `shared/`, compiled into both halves, so they are written once.
- **Convert and drop the old tables** in one migration, with his exported backup as the net and the importer still reading that format.

### The shape

- **Tables** (migration `005_relational`): `player_stats` (the running totals: XP, day streak, puzzle and game ratings and counts), `lesson_progress` (best stars and score, completions, last mistakes), `lesson_runs` (every run), `drill_records`, `puzzle_attempts` (every rated attempt; the "recently seen" list the trainer avoids is now a query) and `games` (one row per game, one open game per person by a partial unique index). The rating stays a running total rather than a sum of deltas, because an Elo depends on the order of what happened.
- **One transaction per fact.** A lesson run updates the totals, the lesson, the run log and the records together. A finished game is replayed with chess.js; the result is read off the final position, and a resignation is the only thing taken on trust. A puzzle's rating comes from `trainer.json`, not from the request.
- **The player's day** for the streak comes from the app (a server in UTC would cut the day in the wrong place for Brazil), bounded to a day either side of the server's.
- **The conversion** is TypeScript, not SQL: `server/src/legacy.ts` turns a version 1 document and its chunks into rows, forgiving the fields older versions left out. Migrations can now `run` code after their SQL, in the same transaction; 005 converts every account, checks the puzzle attempts all landed, and drops `progress` and `puzzle_log`. The backup importer uses the same function for a version 1 file.
- **The backup** is version 2: the rows, built by the server (`GET /api/backup`) and restored by it (`POST /api/backup`), which replaces everything in one transaction.
- **The app** is a thin client: `ProgressProvider` loads the read model and every write answers with the new one. The lesson result waits for the server (with a retry if it cannot be reached); the trainer shows the rating change the server computed.
- **The tests** sign in as a test admin whose progress each script wipes, and seed through the real endpoints (`tests/e2e/env.cjs`). The account test restores a version 1 file and checks every part of it arrived.

### Checked before shipping

An old-schema database was built with the previous server, filled with a document shaped like his (993 XP, ten lessons, a 1017 rating, a puzzle log with lost slots, drill records), and then booted with the new one: every number and every attempt came across, and the old tables were gone. A version 2 backup exported, reset and restored gave back an identical read model.


### Game totals come from the games

After the deploy Mário's card said "1 partida" and the game history was empty. It was a draw from the first games version, which kept only totals in the document, so 005 brought the totals across with no game behind them. He chose to zero it: `006_game_stats_from_rows` recounts the game counters and sets the game rating to the last rated game's, or 800, from the rows in `games`, and every backup restore does the same (`recountGames` in `server/src/account.ts`). A version 1 file no longer carries game totals at all. The card can no longer count a game the history cannot show.

### A game screen that holds still

The move list under the board grew the page, and keeping the last move in view scrolled the whole screen, pushing the board up. Now the board keeps its place and only the list scrolls, in the height left above the footer, keeping the current move in view (the last one while playing, the one on the board in a review).

### Copying a game as PGN

Mário wanted to send a reviewed game out for analysis. The review has a "Copiar PGN" button: the game in PGN (Portable Game Notation, the text every analysis board imports, Lichess and chess.com included) goes to the clipboard, or, where the clipboard is out of reach, to a `.pgn` file. The seven required tags, the computer's level as its Elo, a Termination tag, and the moves in SAN (`src/lib/chess/pgn.ts`).

## 17. An address for every screen

Reloading a game's review dropped Mário on the new game setup: the screen was in-memory state, remembered per tab in `sessionStorage`, and only `/`, `/redefinir` and `/admin` were addresses. He chose addresses for every screen:

| Address | Screen |
|---|---|
| `/` | home |
| `/treino` | the puzzle trainer |
| `/partida` | the game in progress, or a new one |
| `/partidas/<id>` | a finished game's review |
| `/licoes/<id>` | a lesson |
| `/admin` | the admin |
| `/redefinir` | the password reset |

- **One list.** The patterns live in `shared/routes.ts`. The server, the service worker's fallback and the app read that same list, where there used to be three hand-kept copies. Everything else is still a 404.
- **No router library.** `src/lib/router.ts` is the History API and one hook. The app's back arrows go back in the history when the tab came from another screen of the app, and replace the address otherwise. The Android back button walks between screens.
- **A game's address checks access.** `GET /api/games/:id` finds only a finished game of the signed-in account. Another person's game, a missing game and an address that is not an id all get the same 404, so the answer never says whether a game exists.
- **The review is its own screen** (`GameReview`), apart from the game in progress, which keeps its moves in the read model as they are saved, so going to a review and back resumes from the last move.
- **Through sign in.** A password sign in happens at whatever address the app was opened on, so the app opens there. Google comes back to the address it started from: `?next=` is kept in a cookie next to the OAuth state and only honoured if it is one of the app's own addresses (`safeReturnPath`), so the sign in cannot be used to send somebody elsewhere.
- A lesson's result shows at the lesson's address, and a reload starts the lesson again, since its examples are drawn anew on every run.

## 18. Judged moves in the review

Mário asked for the move symbols in the review. He chose Lichess's set and an "Analisar" button that runs once and keeps the result.

- **The symbols:**
  - `?!` inaccuracy;
  - `?` mistake;
  - `??` blunder.

  There is no ! or !!: Lichess marks no good moves, and the rule chess.com uses for them is not public.
- **The rule** (`shared/analysis.ts`) is Lichess's:
  - a move is judged by how much it drops the mover's winning chances, `2 / (1 + exp(-0.00368208 * cp)) - 1` with the evaluation capped at ±1000;
  - 0.1, 0.2 and 0.3 are the thresholds;
  - a mate that appears or is let go is judged by the evaluation on the other side of it, with Lichess's cut-offs of 999 and 700;
  - giving mate is never judged.

  Sources: `modules/tree/src/main/Advice.scala` in lila (https://github.com/lichess-org/lila/blob/master/modules/tree/src/main/Advice.scala) and https://lichess.org/page/accuracy.
- **Where it runs.** The server has no engine, so the review runs the full-strength Stockfish in the browser, 300 ms per position, about half a minute for a game of 80 moves on a phone. It then saves the evaluation of every position with the game: `games.analysis`, from White's side, with the engine's best move. The judgements are derived on read, never stored, so the rule can change without touching the data. The analysis scores nothing, so the server checks only its shape and that the game is the caller's. It goes into the backup too.
- **In the review:**
  - the symbols follow each move in Lichess's colours;
  - at a judged move a line says what it was and which move the engine preferred, drawn as an arrow;
  - the PGN carries each judgement's NAG (`$6`, `$2`, `$4`) and a comment with the better move, as Lichess exports them.

### Why a move was bad, the material balance, and the history where it belongs

- **The sentence.** The engine never explains a move. So the analysis keeps the line it calculated in every position, and `src/lib/chess/explain.ts` reads it for what is certain, in this order:
  1. a mate let in ("Permite mate em 3.");
  2. a mate let slip ("Deixava escapar um mate em 2.");
  3. material lost against the best line ("Perde um cavalo.", "Perde a dama e ganha só uma torre.");
  4. material left on the table ("Deixava de ganhar um bispo.").

  Anything else, the positional reasons no engine puts into words, gets no sentence. The material is counted only up to the line's last quiet move: the engine's line often stops in the middle of a trade (a queen taken, the recapture past the end), and read to the end that looks like a piece won. The validator checks the rule on hand-written analyses (`ONLY=analise`), one of them the engine's own cut-off line. An analysis saved before the lines existed offers "Analisar de novo".
- **The engine's line.** After the sentence, "Ver lances" opens a modal with a board of its own, starting on the position before the judged move and stepping through the line the engine calculated from its preferred move: why it preferred it. The move actually played is already in the review, so the modal shows only the engine's line, and closing it leaves the review on the same move.
- **From the game to its analysis.** The end of a game has "Ver análise", which opens the review and starts the analysis. A reload does not start it again.
- **The material balance.** A number beside the rating during a game and in the review:
  - 0 at the start;
  - positive when Mário is ahead, in green;
  - negative when the computer is, in red.

  It counts the board with the usual values (1, 3, 3, 5, 9), so a promotion counts too. It shows who is ahead without saying what to do, so it needs no engine and fits rated games. He preferred it to Lichess's captured pieces and to a live evaluation bar, which gives away more than the opponent has.
- **The history** of games is offered only where a new game is set up, not during a game or in a review.

### The back button closes what is on top

With the engine's line in a modal, Mário asked that the back button close the modal and nothing else. That holds for every dialog and sheet in the app, since they all go through `Dialog` and `Sheet` in `src/components/ui/`, which use `useBackToClose` (`src/lib/router.ts`):
- **Opening** one adds a history entry at the same address.
- **The back button** leaves that entry, which closes the dialog.
- **Closing it any other way** (X, Escape, tapping outside) takes the entry away again.
- **A button inside the dialog that leaves the screen** ("Sair sem salvar", a row of the game history) leaves the dialog's entry first. The trainer test caught the first version: it left only the dialog and stayed in the lesson.
- **Arrows in the line, text in the assisted game.**
  - The engine's line in "Ver lances" opens with the game's last move marked, and shows each move of the line as an arrow while stepping through it. Only there.
  - The assisted game went the other way: its best move stays under the board as text, with the reason when the engine's line shows one for certain (a mate, material won: `explainBest`), and no arrow on the board.
  - The assisted switch no longer says the game is not rated. The header and the end of the game already say it.
- **The game history is a page.** `/partidas` replaced the sheet, with rated and assisted games in separate tabs (the list takes `assisted=true|false`). The tab is kept with the page's history entry, so closing a review or reloading lands on the same tab. The paged list itself (`HistoryList`) is shared with the trainer's history, which stays a sheet.
- **The engine's own move is never judged.** Mário found 24...Qxc3+ marked "?" with "Melhor era Qxc3+". Each position is searched on its own for 300 ms, and in a sharp position two neighbouring searches can disagree by more than a threshold, so the drop between them judged the very move the engine had chosen. `judgeMove` in `shared/analysis.ts` now leaves a move unjudged when it is the best move of the position before it, whatever the numbers say.
- **Sentences that say whose move it was, in plain words.** Mário's 25. Kf2?? read "Melhor era Kf1. Perde duas torres e dois peões.", which looked like a warning against Kf1. And Kf1 does lose both rooks too: it wins the bishop back and keeps White about +5.5, while Kf2 lets Black force a draw (Stockfish in the app's own build, depth 18). The sentences now:
  - name the move and whose it was: "Com Kf2, você…", "Com d5, o computador…". Each side was already judged from its own point of view; the sentence did not say so.
  - come first from the evaluation when a won position turns level: "Você estava ganhando, e com Kf2 o jogo fica equilibrado.";
  - count material against the engine's best line, each line net of its own like-for-like trades: "perde dois peões a mais do que com Kf1 e deixa de ganhar um bispo";
  - say mates in plain words: "Depois de Bxg2, você pode dar xeque-mate em 5 lances."

  The validator carries the Kf2 position with the engine's own lines.
- **A mate let in names who lets whom, and its first move.** Under the computer's 30. exd5 in one of Mário's games, "Depois de exd5, você pode dar xeque-mate em 3 lances." read as White mating: the sentence sits under the computer's move and right after the computer's best move. The mate was real (30...Qf2+ 31.Kd1 Qxe3 32.dxe6 Rc1#, Stockfish depth 22), and the move starting it was shown nowhere. He chose to keep judging both sides, as Lichess does. The sentence is now "Com exd5, o computador deixa você dar xeque-mate em 3 lances, começando por Qf2+ (dama para f2, xeque)."

## 19. Brought back from Cursos, and the basic mates step by step

Cursos (mariovalney/cursos) was born from this repository and grew its own lesson player. Mário compared the two and brought three things back, and asked for a way to start a board exercise over. Playing 5.3 he also found that he had won the game from the start "by luck": the lesson went from a mate in two straight to that game, with the whole technique in one sentence.

### From Cursos

- **The lamp.** From the first exercise after an explanation, a lamp in the header, beside the XP, opens every explanation shown so far in the run, in a dialog with a Voltar button, at no cost. The explain screen's body is `ExplainBody`, drawn by both, board included. The dialog goes through `useBackToClose` like every other, so the back button closes it.
- **No exercise twice in a lesson.** Each builder draws on its own, so two could land on the same example: 7.3 did it in half of its runs, 3.4 in a third. `buildLesson` (`src/content/curriculum.ts`) draws again, up to 40 times, while two screens share a `key`. The player and the validator build through it, and the validator reports a lesson that still repeats.
- **A repeat earns half the XP.** A level could be reached by replaying the easiest lesson. The server now looks the lesson up before scoring, under the lock on the player's row: the first completion earns in full, every run after it half (`xpFor` in `shared/scoring.ts`). Stars and percentages still use the full points, and `lesson_runs` keeps the XP earned. The app knows a repeat when the lesson opens, so every "+N XP", the header and the result show what the run is worth, and the header says "Revisão, metade do XP".
- Not brought: the longer countdown after feedback with text and the three-option grid rule. Mário left them out.

### Starting over

- **A line** of more than one move of the player offers "Recomeçar" after its first move. The board goes back to the start and the wrong moves already made still count, so the score does not change. The trainer's puzzles get it too.
- **A game until mate** offers it beside "Pular este exercício", and there it is a new attempt, as "Tentar de novo" after a failure: otherwise starting over before running out of moves would always keep the full points.
- The path screen already had one. All three carry `data-restart`.

### The basic mates, step by step

5.3, 5.4 and 5.5 each explain their method in numbered steps and drill it before the full game, with a new kind of check behind the drills: **the box**, the squares the lone king can still walk to (`src/content/lib/box.ts`). With perfect play, queen and king mate in at most 10 moves and rook and king in at most 16 (Wikipedia, "Checkmate", section "Basic mates"), so the full games keep their generous limits.

| Lesson | Drills before the full game |
|---|---|
| 5.3 Dama e rei | shrink the box with the queen at a knight's jump (any jump that shrinks it, or a move as good as the best jump); bring the king once the box cannot shrink |
| 5.4 Duas torres | climb a step of the ladder: a check that shrinks the box; save a rook the king threatens without giving room back |
| 5.5 Torre e rei | cut the king with the smallest box the rook can make; bring the king |

- The box is read straight from the FEN, with the lone king's square emptied, so a square behind it on a line of attack counts as attacked. Against a lone king nothing is pinned, so the attacker's moves are generated by hand, which keeps a lesson build near 100 ms.
- Every wrong move says why: the king moved before the pieces, stalemate, a piece left en prise, or how many squares the box still has and how few it could have.
- 5.3's explanation had an arrow that put the queen next to the king, undefended. Its board now marks the box.
- The validator checks the box on known positions, and its reading of check, stalemate and a piece en prise against chess.js after every legal move of the built screens.

## 20. Every lesson from module 5 on, deeper, and lesson versions

After 5.3 to 5.5, Mário asked for the same review of every lesson from 5.1 on: what is shallow gets improved, "not only more exercises, but strategy explanations too", in words "simple, not boring or too technical, no AI accent or redundancy, the way a teacher would talk". Before it, 29 of those 36 lessons were under the six exercises CLAUDE.md asks for; the openings, Lucena and Philidor had three.

### The pattern

- **A method, not a definition.** The explanation says how to find or build the idea, in numbered steps, and the tip names the common mistake. When a lesson turns to a second idea (a defense after an attack, a plan after a structure), a short second explanation introduces it, and the lamp shows both.
- **Six to eight exercises**, generated where possible, each answer saying why.
- **How it sounds.** Short sentences, "você" and the imperative, a chess term only with its meaning, the reason in everyday terms ("o cavalo no canto só tem 2 casas; no centro, 8"), and none of "é importante notar", "vale ressaltar", "além disso", lists of three adjectives or a closing summary line. A step does not repeat the title, and feedback does not repeat the prompt.

### Per module

| Module | Explanations | New exercises |
|---|---|---|
| 5 | the mate search in steps; how to spot the back rank mate, and its two defenses; why `f7` is weak and how to defend | real mates in one and back rank mates from Lichess puzzles (CC0, the pools were already in `puzzles.json` and unused), the window a pawn opens, who defends `f7`, the whole defense of the scholar's mate with Black |
| 6 | four questions about the opponent's move; why forcing moves come first; what a threat is; "loose pieces drop off" (John Nunn) and three fixes | a quiet threat (a new generator: after it a black piece can be won and none of yours can), protect your loose piece, a real hanging piece puzzle, more checklist cases |
| 7 | the center in numbers; development ending when the rooks see each other; castling and the pawn shield; each common error with its punishment | the center from Black, the shield pawns, three weakening choices, the move that breaks a principle (five positions); every option checked to be legal |
| 8 | how to set up each tactic, in three steps | the piece that starts the blow, on a real position, and a sixth puzzle |
| 9 | each opening's plan | "qual é o próximo lance" at key moments and one idea move per opening (Ng5 against `f7`, the London pyramid, Bg5 pinning the defender of `d5`, `a4` against `...b5` in the accepted gambit, Nc6 and Bc5 for Black, Be7 to undo the pin) |
| 10 | what to do with each kind of pawn (blockade the isolated one; "passed pawns must be pushed", Nimzowitsch), the open file in order, how to make and use an outpost, how to fix a bad piece | semi-open file, doubling the rooks, knight or bishop on the outpost, the plan against an isolated pawn |
| 11 | the square in steps, why the opposition decides, king and pawn in steps with the rook pawn exception, the bridge in four steps, when the rook leaves the sixth rank | more rounds; Lucena and Philidor also in the mirror, with the rook moves of each idea |

The trap in 9.3 is the known one of the Queen's Gambit Accepted: 3...b5? 4.a4 c6 5.axb5 cxb5 6.Qf3, hitting the rook on a8 (Wikipedia, "Queen's Gambit Accepted"); the validator plays it and the app shows it.

### Lesson versions

A lesson reworked after someone completed it would only earn half, as a review. Mário decided that a lesson that changed must be worth redoing: its first run on the new version earns full XP, and it says so on the home.

- `shared/lessons.ts` gives each lesson a content version (1 unless listed). The lessons of modules 5 to 11 are at 2.
- Migration `008_lesson_versions` adds `lesson_progress.version`, 1 for every row already there. Nothing is reset: completions and stars stay.
- A run is a review only when the lesson was completed on its current version. The read model and the backup carry the version; a file without it reads as 1.
- On the home, such a lesson keeps its stars and shows "Nova versão". Once nothing is left undone, the continue card suggests it ("Refazer") before the weakest lesson.

A lesson whose content changes enough to deserve another run gets the next number in `shared/lessons.ts`.

## 21. Studying from a move of a game

Reviewing a game he lost (16. e4??, mate in one), Mário asked to start a game from a move picked in the review: not rated, marked as a study, and saying where it began.

- **Which position.** The one on the review's board, after the move picked, as Lichess's analysis board does with "Continue from here". To play a move differently, pick the one before it. The initial position, and a final position the rules ended, offer nothing.
- **The setup.** "Jogar a partir daqui", under the board, opened a dialog with the level and the assistance, both preset to the game's. Mário then moved it into the footer as "Rejogar", beside "Copiar PGN" turned into an icon, with "Fechar" taking the rest of the row; it is disabled where the game cannot go on. The analysis button, while there is one to run, got a row of its own above the arrows, so the arrows and "Fechar" keep their place. The pieces are his side in that game. Only one game is open at a time, so one in progress has to end first, and the dialog says so.
- **The data.** A study is an ordinary game whose `moves` begin with the first `ply` moves of the original, plus `study_from` and `study_ply` (migration `010_study_games`). Keeping the list from the initial position means the engine sees the whole history (repetitions count across the start), and replay, the PGN and the analysis needed nothing new. The key to the original is checked at commit, so a backup restores its games in any order, and is set to null when the original did not come along in the file.
- **Never rated, counted from where it began.** `isRatedGame` says no to a study, assisted or not. Calling off (before both sides moved), resigning early through the API and the API's undo count the moves from the start, so the moves carried are never taken back.
- **Marked.** "estudo" in the header, "Início do estudo" in the move list with the moves carried faded, a third tab in the history ("Estudos") whose rows say where each began ("Depois de 16. e4"), a link from the review back to the original, and in the PGN the Event tag and a comment at the start.
- **The analysis** of a study takes the original's evaluations for the positions it carries, when the original was analysed with lines, so the engine only runs on the moves played in the study.
- **The history's tabs** had a layout bug that a third tab made obvious: Radix keeps an inactive tab in the page with `hidden`, which the `flex` class overrode, so each empty tab took its share of the height and the assisted games' list started halfway down the page. `data-[state=inactive]:hidden` fixes it.

## 22. A deeper analysis, and the good moves

Mário asked whether the review would ever mark a !!. It did not: Lichess marks no good move, and the rule chess.com uses was not public. He asked for research first.

### What the others do

- **Lichess** judges bad moves only ([Advice.scala](https://github.com/lichess-org/lila/blob/master/modules/tree/src/main/Advice.scala)). Good moves are a recurring request on its forum; the LiChess Tools extension adds them and calls them "interesting", since any detector of brilliance approximates.
- **chess.com** ([how moves are classified](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-and-etc), February 2026) classifies by expected points lost, from the engine and the player's rating. Brilliant is "a good piece sacrifice" that is best or nearly best, leaves the player in no bad position and was needed (not completely winning anyway); Great is a move critical to the result, such as the only good move. Both are more generous for newer players, with no numbers published.
- **Chesskit** (open source) uses Lichess's winning chances: its "Perfect" is the best move with the second best line more than 10 points of win percentage behind, or a move that turns the result; its "Splendid" adds a piece sacrifice. **WintrChess** works in centipawns, with a hanging piece heuristic for the sacrifice and a 150 cp gap to the second line for "great".
- **Duolingo** ([September 2026](https://blog.duolingo.com/engineering-game-review/)) defines brilliant as unexpectedly strong, found with a human-like network (Maia); a sacrifice is not required. **Zaidi and Guerzhoy** ([2024](https://arxiv.org/abs/2406.11895)) predicted the moves Lichess users marked !! at 79% and found that what people call brilliant is the best move that a human-level engine finds weak, that is, hard to understand.
- A vendor's [benchmark](https://www.chessigma.com/benchmarks/brilliant) against chess.com's badges shows how far the open heuristics drift: WintrChess agreed on 45 of 100, Chesskit on 23.

Every open implementation needs the engine's second best line. Mário turned down a looser bar for low ratings (the symbol would stop meaning the same thing) and chess.com's Excellent and Good tiers (a label on almost every move says nothing).

### A deeper analysis that is not lost

Measured with the app's own engine on five positions, 300 ms reached depth 15.9 on average and 600 ms 17.7; asking for two lines at once (MultiPV 2) costs one to four plies at the same time, as the nodes are split between them. The analysis runs after the game, and Mário said it can take longer, so:

- **600 ms per position**, one line: about a minute for a game of 40 moves, three for 120. The judgements already shown come from searches about two plies deeper.
- **Saved as it goes**, every 10 positions and when it stops: a stopped analysis is its first positions, `PUT /api/games/:id/analysis` accepts that prefix, and the review offers "Continuar análise" (`data-game` analysis `partial`). Nothing stays in the browser.
- **The screen stays on** while it runs (`useWakeLock`, the Screen Wake Lock API), since Android suspends a page whose screen goes off.

### The only move (!)

- **The rule** (`isOnlyMove` in `shared/analysis.ts`) is on Lichess's scale, the one the app already judges with: the move played was the engine's best, and the best of the others drops the mover's winning chances by 0.2, Lichess's threshold for "?". In words, any other move would have been a mistake or worse. It is chess.com's "only good move" and Chesskit's gap to the second line, with the app's own threshold.
- **The second line** comes from a second search, only where the move played was the engine's best: UCI `searchmoves` with every other legal move, 600 ms, stored as `alt` with that position (null when there was no other move). It keeps the main search at full depth, where MultiPV 2 would split it, and it runs on about a quarter of the moves.
- **Never for a move that is expected rather than found.** Mário asked that the ! not be handed out lightly, so it was measured first: six games between the app's 1000 and 1200 levels, 480 moves, 13 passing the bare rule, nearly all obvious. They are left out: a recapture, a capture right after the opponent's mistake ("?" or "??", such as a king taking a piece left hanging), a move that mates at once, and a move after which the mover is still clearly losing (winning chances below -0.3). What is left is about one move in a hundred, under one per game for both sides together. A position already won needs no rule of its own: the curve flattens, so +20 against +8 is no drop.
- **In the review** the line says "Lance único. Até a melhor alternativa, Nf3 (cavalo para f3), seria um erro.", "um erro grave" when it was a blunder, in Lichess's study colour for a good move, with "Ver lances" for the line from the move. The PGN carries $1, the standard's good move.
- **The first wording** was "Qualquer outro seria um erro grave. O melhor deles era Kb5 (rei para b5).", and Mário read "o melhor deles" as the best move of all, the one the engine would have played instead. Naming the move as "a melhor alternativa" leaves no room for that reading.
- **Analyses saved before** have no `alt` and are offered again, like those saved before the lines existed. A study does not carry the original's evaluation of the position where it begins, since whether that one needs `alt` depends on the study's own move.

### The brilliant move (!!)

- **The rule:** a move that stands alone as above and gives up material, as the engine's line from it shows (`sacrificeIn`). The material is counted after each quiet move only, the way the sentences already count it, so a trade under way (a piece taken, the recapture next or past the end of the line) is no loss. Two pawns or more: a piece for a pawn, or the exchange.
- **The line, not a hanging piece.** WintrChess and chess.com look at a piece left en prise; here the line has to show the material actually going. A sacrifice the best defence declines gets no !!: the same choice the sentences made, saying only what the lines show for certain, so fewer marks and none false.
- **A capture after the opponent's mistake counts here.** In Légal's trap 4...g6? is a blunder and 5.Nxe5 is a capture, which the ! leaves out, but it gives up the queen: "Brilhante. Com Nxe5, você entrega a dama e dá xeque-mate em 2 lances." The validator and the game test carry that line.
- **The sentence** says what the move gives up and what it brings when the line shows it for certain: a mate, material won, or the material back ("e recupera o material"). With nothing that sure, it falls back on the only move's sentence. Mário asked that it not mention "the engine's line": the sentence says what happens on the board instead. The PGN carries $3, the standard's brilliant move, in Lichess's study colour for it.

## 23. Explanations that show the moves

Reading 5.5, Mário asked for explanations that are more human, with the moves demonstrated, the board highlighted wherever a lesson talks about a number of squares or a stretch of the board ("talvez um overlay com opacidade"), and the lessons' copy reviewed with the escrita-sem-sotaque skill. Module 5 went first, as a pilot.

- **The demonstration** (`ExplainScreen.demo`): one frame per numbered step, with the moves of that step in UCI, from where the step before left the board, and what to draw once they are on it. The screen then shows the board and one step at a time under it, with arrows to walk the steps and "Ver de novo" on the last. A step plays its moves one by one (0.75 s apart), and going back plays it again, so each step is the teacher moving the pieces while saying it. Arrows, marks and the area wait until the moves are done. The lamp shows the same.
- **The area** (`BoardSpec.area`): the squares tinted in a colour of their own, violet, apart from the blue marks and the yellow last move, with the edge of the region outlined. For the basic mates `boxDemo` draws the lone king's box after each step, from the same `box.ts` the drills judge with, so the queen's diagonals leave holes in it: those are squares the king cannot reach.
- **Module 5:** 5.1 plays the only check and shows why there is no escape; 5.2 asks its three questions on the board and then plays the rook to the back rank; 5.3, 5.4 and 5.5 play the whole technique, the box shrinking at each step (the king walk of 5.5 ends with the kings face to face and the mate on the edge); 5.6 plays the defence against the scholar's mate from Black's side. Every line was checked move by move with chess.js, and the validator replays every demo.
- **The copy**, reviewed with the skill: the count announcing the steps went ("O mate vem em quatro passos:"), the steps say what the board shows ("Aqui só tem um: a torre em `e8`"), the tip on the opposition got its agreement back, and a generic line after a defended mate ("resolve muitos problemas") says what changed instead.

### Module 2, and areas that are not rectangles

- **The area's edge** is drawn only around a full rectangle (a box on the edge, a strip). Around holes, such as the queen's diagonals inside the box of 5.3, or scattered squares, such as a knight's jumps, it outlined every square; there the tint is drawn alone. Once a step's area is drawn, the last move's highlight goes, so the two colours never mix on one square.
- **A lone piece moves twice in a row.** On a teaching diagram where the side to move has no king (one rook showing how it moves), that side passes and the same piece moves again (`playDemoMove`); anywhere else the turns are the game's, so a two-sided demo with a move out of turn still fails the validator.
- **Module 2** shows each piece's reach and counts it, the numbers that later make the case for the centre: the rook reaches 14 squares from anywhere on an empty board, the bishop 13 in the centre and 7 in a corner, the queen 27 and 21 on the edge, the king 8 and 3, the knight 8 and 2. Each lesson's second explanation plays what a piece in the way does: an own piece stops the line, an enemy piece is captured, and the knight jumps out over its pawns. The pawn shows the double step, the capture and a promotion to a queen.

### Module 3

- **A step can start over from a position of its own** (`DemoFrame.fen`), to show another answer to the same position: the three ways out of a check (flee, block, capture, from one position where all three exist), the check that is not mate next to the one that is, and the queen move that stalemates next to the one that mates.
- **Module 3** plays a capture with a piece and with a pawn, a protected knight that the rook would take at a loss, a check given and answered, the safe squares around a king next to an attacked file (as an area), the back rank mate checked step by step, the stalemate that comes from a careless queen move, castling on both sides, a knight promotion that forks king and queen, and en passant from the double step on.

### Module 8

- **Each tactic is played on its example twice.** The concept screen plays the blow and what it wins (the fork on `c7` and the rook taken; the pinned knight attacked by a pawn; the skewer through the king to the queen; the bishop leaving with check to uncover the rook; the knight's double check that leaves the king three squares; the defender taken before the bishop; the deflection of a real game). The "como montar" screen, which had no board, now has the same example and shows the search: the targets marked, the square or line found, then the move.
- **The example of the deflection is fixed** to the Lichess puzzle 0JCIA (CC0), 29.Qh7+ Kf8 30.Qxh8#, kept out of the lesson's rounds, so its text can name the squares.
- **The success lines lost their exclamations** ("Garfo!", "Espeto!", "Xeque duplo!"), which cheered on top of the "Certo!" title.

### Module 9

- **Each opening is played from the first move**, a step per idea: 1.e4 e5 2.Nf3 Nc6 3.Bc4 with the bishop's aim at `f7`; the London's bishop out before `e3`, then the pyramid drawn as an area; the Queen's Gambit offered, taken, and the pawn won back; 1...e5 for Black up to the freeing `d5`; the Queen's Gambit Declined up to `c5`. The plans, which had no board, now play their steps from the position the lesson's line reaches, and a step starts over from another position where the plan needs one (`Ng5` against `f7`).
- **Nothing an exercise asks is played before it.** The weak `b2` of the London shows the attack, not the defence the next screen asks for, and the elephant trap stops at `Nxd5`, which only looks safe because the knight on `f6` seems pinned; the lesson's line then asks for the refutation.

### Module 11

- **The rule of the square is drawn as an area**, the pawn's square outlined from `a5` to `d8`, and then the king walks in and takes the pawn. The opposition shows the kings locked on `e5` and the king that had to move giving way; the key squares are drawn, the defending king arrives in time to cover all three, and taking the opposition lets the king in on `f5`.
- **Lucena and Philidor are played in full**: the bridge from the check to the rook on the fourth rank (drawn as an area) and the king walking out until the rook blocks the checks; Philidor's rook holding the sixth rank (an area) and then checking from behind once the pawn reaches it.

### Module 10

- **Areas carry the definitions**: the empty neighbouring file that makes a pawn isolated, and the files ahead of a passed pawn with no enemy pawn; the open file a rook goes to; the bad bishop's 6 squares beside the good bishop's 11 with the same pawns, and the 9 the bad one reaches once it leaves the chain (counted with chess.js).
- **The plans are played**: the blockade of an isolated pawn, a rook going after doubled pawns, a passed pawn pushed; the rooks doubled on the open file and the one that reaches the seventh rank; the knight to the outpost; the bad bishop offering its trade; and the planning routine on one position, from reading the pawns to the worst piece (a knight with 3 squares) taking the outpost and the rook trade offered on the open file.


### Module 7

- **The centre is drawn as an area**, then the knight's 2 squares in the corner and its 8 on `d4`. Fighting for it is played from the first move (the pawns, then the knights pointed at it), next to a game where Black spent two moves on the edge and left all four squares to White.
- **Development and castling are played as one game**, an Italian up to the rooks that see each other along the first rank (an area), and the king's side lesson shows the squares the knight and bishop cleared, the castling, and the three pawns of the shield.
- **The common errors use examples the exercises do not.** The exercises play the fool's mate and punish an early `Qh5`, so the explanation shows `f6` punished by the knight sacrifice on `e5` and the queen's check on the open diagonal (the Damiano), the queen taken back on `d5` and chased by the knight from `c3` (the Scandinavian), and the two pawns taken in the Danish while both White bishops aim at `f7` and `g7`.

### Module 1

- **Files, ranks and diagonals are areas** instead of marked squares with an arrow: the `e` file and the fourth rank outlined, a diagonal tinted. The name of a square is found in steps, the file, then the rank, then the square where they cross, labelled only on the last step (`DemoFrame.labels`, which replaces the board's labels once the step is played).
- **The long diagonals are drawn one at a time**, each with the colour of its squares, and then together. The starting position shows each side's 16 squares, the rooks, knights and bishops one pair of files at a time, and the check before playing as three steps on the board (light square on the right, rooks in the corners, queen on her colour) instead of a sentence that announced "três coisas".

### Module 4

- **Material and trades are counted on the board.** The material screen adds up each side, pieces marked, and subtracts; a trade and the capture of a protected queen are played capture by capture, each step with the points won or lost and the balance on the last one (3 - 5 = -2, 9 - 3 = +6).
- **Notation is read as it is played**: `e4` and `e5` with no letter for the pawn, `Nf3` and `Nc6` with the reason the knight is `N` (the `K` is the king's), `Bb5` with the capital for the piece and the lowercase for the file. The symbols get a move each (`Bxc6`, castling, `Rd8#`, `e8=Q`) instead of one sentence listing six, and the two knights that reach `d2` are shown before `Nbd2` is played and `R1e2` is played on a board of its own.

### Module 6

- **The questions are asked on one position each, with their answers.** The first question plays the bishop's move from `e7` to `b4` and answers each step: where it went, the loose knight it attacks, the knight on `g5` it no longer defends, and no mate threat. The forced moves show a knight check that forks king and rook, a free capture and a pawn that attacks a knight worth more, each on a board of its own.
- **Threats and fixes are played.** A threat on a loose piece and one on a piece worth more (a knight attacking the queen); a loose bishop under attack protected by the rook, moved to a square the pawn defends, and traded, the three from the same position. The fix screen no longer announces "três jeitos".

## 24. Famous games, commented move by move

Mário asked to see old, famous games with every move described and a human explanation of it, such as "o peão nessa casa avança para ficar passado".

- **Six games**, each for an idea the course teaches: the Immortal Game (1851, material given for an attack), the Opera Game (1858, development), Réti x Tartakower (1910, the double check), Edward Lasker x Thomas (1912, the king hunt), Botvinnik x Capablanca at AVRO (1938, the passed pawn, the one his example asked for) and Byrne x Fischer (1956, the windmill of discovered checks). They are at `/famosas`, from a card on the home, in the order they were played.
- **By topic, in two steps**, as Mário asked after the first version: `/famosas` lists the topics in the order the course teaches them, each naming its games; `/famosas/<topic>` lists the games with their description, which also opens the game before its first move. The one-line summaries the cards had went, since the description says more. Topics and games share `/famosas/<id>`, so the validator keeps their ids apart.
- **Six more, in five topics**, when Mário asked for more games and more sections ("A ideia é aprender"): Légal's mate (1750, the pin that does not hold), the Evergreen (Anderssen x Dufresne, 1852, the double check), Steinitz x von Bardeleben (Hastings 1895, the rook that checks four times), Levitsky x Marshall (Breslau 1912, the queen en prise three ways), Sämisch x Nimzowitsch (Copenhagen 1923, the outpost and the "zugzwang") and Deep Blue x Kasparov (game 6, 1997, a known knight sacrifice against a move order mixed up). The topics became Desenvolvimento (the Immortal, the Opera Game), Armadilhas de abertura (Légal, Deep Blue), Xeque duplo e xeque descoberto (the Evergreen, Réti, Fischer's windmill), Ataque ao rei (Steinitz, Levitsky, Lasker x Thomas, whose point is the king hunt) and Estratégia (Nimzowitsch, Botvinnik's passed pawn). Légal gave a rook, so a game can start from a FEN (`FamousGame.start`), which the replay, the viewer and the validator begin from.
- **Where the six new ones come from**: [Legal Trap](https://en.wikipedia.org/wiki/Legal_Trap), [Evergreen Game](https://en.wikipedia.org/wiki/Evergreen_Game), [Levitsky versus Marshall](https://en.wikipedia.org/wiki/Levitsky_versus_Marshall), [Immortal Zugzwang Game](https://en.wikipedia.org/wiki/Immortal_Zugzwang_Game) (notes by Nimzowitsch) and [Deep Blue versus Kasparov, 1997, Game 6](https://en.wikipedia.org/wiki/Deep_Blue_versus_Kasparov,_1997,_Game_6) on Wikipedia, and Edward Winter's [Steinitz v von Bardeleben](https://www.chesshistory.com/winter/extra/steinitzvonbardeleben.html) for Hastings, since accounts of its end disagree: Winter quotes Pollock (La Stratégie, October 1895) on von Bardeleben leaving without resigning, as a protest against the applause, and a steward who saw Steinitz wait fifty minutes and then show the spectators every variation. The engine corrected the usual story there: after 25...Kg8 26.Rg7+ only 26...Kh8 allows the famous mate, while 26...Qxg7 loses a knight and no more, so both are lines and the comment claims no forced mate. It also fixed a draft of the Evergreen's 15...Qf5, where the threat is the knight leaving `e4` with check and uncovering the bishop, not the bishop itself.
- **Reading only.** There is nothing to answer, so nothing is scored and nothing goes to the server: the games are data in the bundle (`src/content/famous/`), like the lessons.
- **Every move has its comment**, under the move read out by `moveLabel` (`27. fxe6 (peão captura em e6)`). The comment says why the move was played, and what it threatens or allows, in squares rather than SAN, so the readings stay with the helper. Arrows, marks and areas draw what the comment talks about; at 27.fxe6 the area is the passed pawn's way to promotion and the squares beside it, with no black pawn on them.
- **Lines that were not played** sit under the move they belong to ("E se 33...Ke8?", "Mate mais rápido: 16.O-O") and open in the review's `LineDialog`, which took a `title` for them. A line starts before the move (another choice) or after it (the answer it would get).
- **Where the facts come from.** The move lists and the context are from the English Wikipedia article each game links: [Immortal Game](https://en.wikipedia.org/wiki/Immortal_Game), [Opera Game](https://en.wikipedia.org/wiki/Opera_Game), [Double check](https://en.wikipedia.org/wiki/Double_check) for Réti's, [Edward Lasker](https://en.wikipedia.org/wiki/Edward_Lasker), [Botvinnik versus Capablanca](https://en.wikipedia.org/wiki/Botvinnik_versus_Capablanca,_AVRO_1938) and [Game of the Century](https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)). An opinion is attributed to whoever the article cites for it (Steinitz and Hübner on the Immortal, Botvinnik on his own 14...c4, Kmoch on the faster mate at 37...Re2+).
- **Every tactical claim was checked with the engine**, the app's Stockfish run under Node on every position of every game, two lines each. That changed several drafts: 3...Qh4+ in the Immortal does not force the king to move (`g3` is legal, only bad); 15...Nxd7 in the Opera Game allows mate in two where 15...Qxd7 only lost material; Lasker had a quicker mate with 16.O-O; and a draft that had a knight covering `e7` was wrong.
- **The move shown is kept with the page's history entry**, so a reload or coming back to the page lands on it. The arrow keys, Home and End walk the moves, as on any board online, and the header shows the material balance from the side the board is seen from (Black's for Fischer's game).
- **Checked:** `ONLY=famosas pnpm validate` replays every move and every line with chess.js, requiring the exact SAN (check and mate signs included), a comment on every ply, valid squares, and a result that matches the final position (a game that does not end in mate needs its ending sentence, "Capablanca abandona.", "Von Bardeleben perde pelo tempo."). `pnpm e2e:famous` walks the screens.

## 25. Friendly games: a worker, three levels and the game's layout

In December 2026 four variants came in to be played for fun, never rated: King of the Hill, Three-check, Racing Kings and Chess960, with the rules from Fairy-Stockfish compiled to wasm (`ffish-es6`). After the first version Mário asked for the game's sound and pace ("Não tem som no amistoso. Tbm parece ser instantâneo o movimento adversário. Veja como a partida faz e copie."), then whether the friendly games had a difficulty, then for the game's layout.

- **The search froze the screen.** The opponent searched for 650 ms on the main thread, so the board stopped animating (one 650 ms frame) and the reply landed at once, without a sound. Rules and search moved to a Web Worker that keeps nothing between requests: each one carries the game from its start and gets back every legal move with the position it leads to, so the player's own move needs no round trip. The reply waits for the game's minimum (`MIN_THINK_MS`, 350 ms, now in `src/lib/engine/pace.ts` for both) and the moves make the game's sounds. The e2e measures it: no frame passes 250 ms while the computer thinks, and both moves are heard.
- **A wasm that does not load** left the game loading forever, with nothing to tap, because ffish's glue never reports the failure. The worker loads the wasm itself, through Emscripten's `instantiateWasm` hook, and the screen offers to try again.
- **The quickest win.** The validator caught the search picking at random among mates it had seen; wins and losses now go without the 16-centipawn variety, so a win in one is always taken.
- **Three levels, on the modes screen.** Mário chose Fácil, Médio and Difícil, picked once for the four modes and kept on the device. Fácil searches one move deep and plays at random 20% of the time, as the game's weakest levels do; Médio searches two, so it sees the reply and stops a win in one (the validator puts a white king one step from the centre, where only a rook on the fourth rank holds, and Médio finds it every time); Difícil is the search as it was, six moves deep within 650 ms. Médio is the default.
- **Laid out like a game.** The game's header (the variant as its title, the level under it, the material balance, no rating), the move list, and the bar at the bottom with the goal, "O computador está pensando." or the illegal move's sentence, and "Abandonar", which asks nothing since nothing is rated. The result takes the bar in the game's words, so a stalemate reads "Afogamento." here too. The board shows the variant's start while ffish loads, from a FEN the validator checks against ffish's own.

## 26. No auto-advance

In December 2026 Mário asked for the lessons' auto-advance to go. Since September a correct answer inside a lesson moved on by itself after 1.5 s, with a countdown on "Continuar" that any touch paused. Now every answer waits for "Continuar", so the feedback and the comment under a move stay on screen for as long as it takes to read them. The countdown and its hook are gone from `FeedbackBar`, and `e2e:auto` checks the opposite of what it used to: after each correct answer the lesson holds still for three seconds and moves on only when "Continuar" is tapped.

## 27. The famous openings

Also in December 2026, Mário asked for every famous opening in module 9, "com bastante exercício e explicações de por que usar elas, variantes e a razão de cada movimento". The module went from five lessons to twenty, in the order a player meets them: the games with 1...e5 (Italiana, Espanhola, Escocesa, Gambito do Rei, Com pretas contra 1.e4, Petrov), the other answers to 1.e4 (Siciliana, Najdorf e Dragão, Francesa, Caro-Kann, Escandinava), the queen's pawn (Gambito da Dama, Com pretas contra 1.d4, Eslava, London), the Indian defences and the Dutch (Índia do Rei, Nimzo-Índia, Grünfeld, Holandesa) and the Inglesa. The five lessons that existed keep their ids (`m9-l1` to `m9-l5`), so nobody loses progress; the new ones are `m9-l6` to `m9-l20`, and the course numbers lessons by position, not by id.

- **One pattern per opening.** An explanation of why to play it, what it fights for and what it costs, with the moves played on its board; the main line, with a comment on each of the player's moves saying why it is played; exercises on one idea each (the move that carries the plan, the square the opening leaves weak, the pieces that attack a point); the main variants in one explanation; a known trap where the opening has one (Noah's Ark in the Spanish, 2...Bc5 declined badly in the King's Gambit, 4.Qe2 in the Petrov, the smothered mate on `d6` in the Caro-Kann, the discovered attack in the French Advance, Teed x Delmar, 1896, in the Dutch); and a closing question. The lessons point to the famous games that start with the opening (the Immortal for the King's Gambit, the Evergreen for the Evans Gambit, Lasker x Thomas for the Dutch, Levitsky x Marshall for the French, Réti x Tartakower and Deep Blue x Kasparov for the Caro-Kann, Botvinnik x Capablanca for the Nimzo-Indian, the Immortal Zugzwang for the Queen's Indian, Byrne x Fischer for the Grünfeld).
- **An answer is never shown right before it is asked.** Where an exercise asks for a move, the explanation before it stops a move short, or draws the plan without the move.
- **Lines in SAN.** `src/content/lib/openings.ts` takes lines as books write them and turns them into the UCI the screens use, throwing on an illegal move; `m9-aberturas.ts` uses it too. The Italian gained Black's answers (Giuoco Piano, Two Knights, Evans Gambit) and the 5...Na5 exercise, and went to version 3.
- **Every claim and every accepted move was checked with the engine**, the app's Stockfish under Node with several lines. That changed drafts: the King's Gambit line is 3...d5, level (+0.12), after a draft's line in the Hanstein scored badly; the Scotch Gambit "trap" was only equal, so it went; 8.d4 in the Closed Spanish is -0.41, and Noah's Ark costs -4.47 after it; 5...Nxe4 in the Open Spanish is +0.40 after 6.d4, so the material does come back; in the Two Knights, 5...Na5 is the best move; in the French Advance, 7...Nxd4 is already +4.5 for White; in the Slow Slav, 6...Qc7 (+0.12), Qc8, Qb6, Qd7 and b6 all hold `b7` and are accepted, while Bc8 is refused as a retreat; in the King's Indian, 9...Nxe4 wins the pawn back (-0.11), and with the centre closed 9.c5 is -0.27, so the Bayonet exercise takes b4 and a3 and says why c5 is early; in the Grünfeld Exchange 7...c5 and 9.Be3 are the engine's first choices; in the English, 4.cxd5 is +0.18 against -0.78 for the next move; and in the Petrov trap the defence is 4...Qe7 (+0.72), which corrected a draft's sentence.
- **Where the facts come from.** The English Wikipedia article of each opening ([Ruy Lopez](https://en.wikipedia.org/wiki/Ruy_Lopez), [Scotch Game](https://en.wikipedia.org/wiki/Scotch_Game), [King's Gambit](https://en.wikipedia.org/wiki/King%27s_Gambit), [Petrov's Defence](https://en.wikipedia.org/wiki/Petrov%27s_Defence), [Sicilian Defence](https://en.wikipedia.org/wiki/Sicilian_Defence), [Najdorf](https://en.wikipedia.org/wiki/Sicilian_Defence,_Najdorf_Variation), [Dragon](https://en.wikipedia.org/wiki/Sicilian_Defence,_Dragon_Variation), [French](https://en.wikipedia.org/wiki/French_Defence), [Caro-Kann](https://en.wikipedia.org/wiki/Caro%E2%80%93Kann_Defence), [Scandinavian](https://en.wikipedia.org/wiki/Scandinavian_Defense), [Slav](https://en.wikipedia.org/wiki/Slav_Defense), [King's Indian](https://en.wikipedia.org/wiki/King%27s_Indian_Defence), [Nimzo-Indian](https://en.wikipedia.org/wiki/Nimzo-Indian_Defence), [Grünfeld](https://en.wikipedia.org/wiki/Gr%C3%BCnfeld_Defence), [Dutch](https://en.wikipedia.org/wiki/Dutch_Defence), [English](https://en.wikipedia.org/wiki/English_Opening)) for names, dates and the main lines; Edward Winter's [Scotch Game](https://www.chesshistory.com/winter/extra/scotch.html) for Kasparov bringing it back in 1990. Where the origin is disputed the copy says so: the Dragon's name "conta-se" from the constellation. "The best-scoring defence" for the Sicilian is not in the sources, so the lesson says only that it is the most played.
- **Checked:** `ONLY=m9 RUNS=200 pnpm validate` and a walkthrough of the twenty lessons.

## 28. A game step by step

Still in December 2026, Mário said he wanted to fit in with the people he watches and plays: to know how a game goes, step by step, and the words players use ("a ideia de ir para a casa X", "posição aguda", "ala do rei"). Module 12, "Uma partida passo a passo", has five lessons (`m12-l1` to `m12-l5`, `src/content/lessons/m12-partida.ts`). The new tactics lessons he also asked about come after it.

- **As fases da partida.** Opening, middlegame and ending, each shown on its board; "sair da teoria" tied to the Book label of lesson 4.4; connecting the rooks; the active king and the passed pawn in an ending (the saying "peão passado é para ser empurrado" goes back to Nimzowitsch's "passed pawns must be pushed").
- **Qual é a ideia?** Three questions for any move: what it attacks, where the piece is going (a **manobra**; "de passagem" was avoided, since lesson 3.7 uses it for en passant) and what it prevents (**profilaxia**). Exercises read the idea of c3 and Bb5 for White and Ba7 and Bb4 for Black, follow the knight from e1 to d3 in the King's Indian, stop Ng5 in the Two Knights and take g4 away with h3 in the Closed Spanish.
- **Avaliar a posição.** "Igual", "melhor" and "ganhando" tied to the evaluation bar, sharp against calm, and **iniciativa**, **contrajogo** and **compensação**, shown on the Evans Gambit and asked on the Morra.
- **Uma partida do começo ao fim.** An example game, said to be one, played as White in acts: a Giuoco Pianissimo, the knight's manoeuvre Nbd2-f1-g3-f5, a blunder ("capivarada") and its punishment, what converting an advantage means, and a typical ending with an outside passed pawn, presented as a separate position, not as the same game. The ending is a `sequence` built from a FEN in the lesson file, since `lineScreen` starts from the initial position.
- **Jogando online.** The time controls as Lichess names them, the increment, losing on time, premove, rating, hanging a piece, GG, rematch and tilt. One hanging piece is a real Lichess puzzle (the `hangingPiece` pool).
- **Engine checks**, the app's Stockfish under Node with several lines: in the Two Knights after 4.Ng5, 4...d5 is the only move that holds (+0.08); the next best, 4...Bc5, is +1.04, so the exercise accepts d5 alone. In the Closed Spanish, 9.h3 is the first choice (+0.42), and after 9.d4 the engine answers Bg4. The Morra after 4.Nxc3 is -0.12, a pawn down and level; the Evans after 6.d4 is -0.10, and 8...d5 gives the pawn back at -0.11. The sharp and calm positions are all close to level, so the exercise is about the kind of game, not about who is better: the Yugoslav Dragon +0.11, the Fried Liver +0.97, the Berlin ending +0.11, the London +0.15, the Najdorf English Attack +0.52, the Exchange Slav +0.12. In the example game the opening is the book line of the Giuoco Pianissimo, which the engine keeps between 0 and +0.3; from 10.Nbd2 on every White move is its first choice or within 0.1 of it (12.Ng3 is +0.11 against +0.18); 16...g6 drops from +0.05 to +2.48, past Lichess's 0.3 for a blunder, and both 17.Nxh6 (+2.48) and 17.Bxh6 (+2.45) are accepted; after Nxh6 the king cannot take back, since the bishop on c1 guards h6. In the ending, h4 is already on the board, because a draft's 3.h4 was not among the engine's first three moves; now every White move is the first choice or within 0.02 of it. In lesson 12.1's pawn ending, Kf3 is both the only move that brings the king closer to the centre and the best (+6.74); the Black king starts on e7, inside the square of the b-pawn, after a draft's king on g7 let b6 win at once.
- **Where the facts come from.** The time controls from the [Lichess FAQ](https://lichess.org/faq): the estimated duration is the initial time plus 40 times the increment, and bullet ends below 3 minutes, blitz below 8, rapid below 25. Losing on time against a side that cannot mate is a draw under the FIDE Laws of Chess, [article 6.9](https://rcc.fide.com/?p=862). The Giuoco Pianissimo from the [Italian Game](https://en.wikipedia.org/wiki/Italian_Game) article.
- **Checked:** `ONLY=m12 RUNS=200 pnpm validate` and a walkthrough of the five lessons.

## 29. Games with no connection

In December 2026 Mário asked for the app to work offline, "pelo menos as partidas", and agreed that a game played offline need not count ("Partida off-line pode não contar"). That brings back part of the offline promise section 12 gave up, and keeps what it was given up for: the browser still keeps nothing of the account.

- **What works.** Whatever runs in the browser alone: a game against the computer (Stockfish already ran in a Web Worker), the friendly games and the famous games. Lessons and the trainer report to the server, which scores them, so they wait for the connection.
- **Never sent, never rated.** Sending a game played offline later would mean taking a result the server did not see and recounting the rating around it, which is what Mário did not want to manage. The first version kept the game in memory only, so closing the app lost it; Mário answered "Pode guardar no aparelho. Só não queria precisar gerenciar o rating", so the open game is kept on the device (`lance-a-lance:offline-game:v1`) until it ends, and a reload resumes it, offline or online. It goes over the server's open game, since it can only end on this device, and signing out forgets it. Nothing else of the account is kept in the browser.
- **Two ways in.** The installed app opened with no network shows "Sem conexão" with buttons to the three, and tries the server again by itself on the browser's `online` event. A game started while the server is out of reach (the start hits `ApiOffline`) is played on the device instead of failing, with the account's rating still on screen and unchanged. A study is not, since it copies a saved game.
- **The engines come with the install.** Stockfish (about 1.8 MB) and Fairy-Stockfish (about 0.9 MB) used to be cached on first use, so a phone that had never played could not play offline. Now both are precached: about 2.7 MB more on install, and again only when a file changes, which is rare, since the engine is shipped as published and ffish's file name carries its hash. The old runtime caches are deleted on boot.
- **Checked:** `e2e:offline`, new and in CI. With the network cut, a game against the computer starts, resumes after leaving the screen and ends unrated with no analysis offered, a friendly game plays, and the account opens by itself once the network is back, with no game saved; a reload in the middle of a game resumes it, offline and online. With the server refusing to start a game, it is played on the device and the account never hears of it.

## 30. Six more tactics

In December 2026, with the offline games done, Mário asked for the rest of the queue: the tactics the trainer already filters by and the course did not teach. Module 8 went from seven lessons to thirteen, after Desvio: **Atração**, **Peça presa**, **Lance intermediário**, **Ataque em raio X**, **Interferência** and **Liberação**, the names the trainer uses for Lichess's `attraction`, `trappedPiece`, `intermezzo`, `xRayAttack`, `interference` and `clearance`. Each follows the module's pattern (`tacticLesson`): the idea with its moves played on a board, the piece that starts the blow on a real position, three puzzles, the method in three steps on the same board, three more.

- **Where the puzzles come from.** The pass over the Lichess dump that built the first seven pools did not include these themes. Rather than download the dump again, `scripts/curate-tactics.ts` takes them from the trainer's own puzzles (`trainer.json`, Lichess CC0), up to rating 1500 and three moves of the player, each puzzle in one pool only (the smallest pools pick first), and merges them into `puzzles.json`. That leaves 15 to 55 puzzles per theme, enough for the seven a lesson draws. The same puzzles can come up in the trainer.
- **The examples.** Four are built positions, two are real games:
  - Atração: `3q1bk1/pp3pp1/2p5/6N1/8/8/PPP2PP1/4R1KR w`. 1.Rh8+ Kxh8 (forced: the bishop and the pawns close the other squares) 2.Nxf7+ and 3.Nxd8. The engine gives +8.1 for 1.Rh8+ and +0.2 for the next move.
  - Peça presa: `6k1/pp3pp1/2p5/8/8/2P2P2/PP1N1KPb/8 w`, the bishop that took on h2. 1.g3 is +4.5, every other move about 0. A first draft with the king on f1 lost the point (the bishop took g3), and one with a black pawn on h7 gave Black a way out with ...h5-h4.
  - Lance intermediário: Lichess puzzle 01e5j. 24.Qxf8+ Kxf8 25.Rxb5 is +7.1; 24.Rxb5 at once is -2.6, since 24...Rxa8 leaves Black two pawns up.
  - Ataque em raio X: `6k1/2Rr1pp1/3r3p/8/8/8/3R1PPP/6K1 w`. 1.Rxd7 is +5.6; the h6 pawn is there so that 1.Rc8+ is no back rank mate (+0.0).
  - Interferência: `2r4r/4kpp1/1N2p3/4P3/8/8/5PPP/2RR2K1 w`. 1.Rd7+ (the knight guards d7, the e5 and e6 pawns close d6, e6 and f6) and mate on c8 with the king on e8 or f8, in the way of the h8 rook. Mate in 2 for the engine.
  - Liberação: Lichess puzzle 04YLh. 28.Qxd5+ cxd5 29.Rf8#, the queen leaving the f-file with check; mate in 2 for the engine.
- **Checked:** `ONLY=m8 RUNS=200 pnpm validate`, a walkthrough of the six lessons and a screenshot of every step of each first explanation.

## 31. Aprender first, and games set up on the board

In December 2026 Mário asked for the home to list Aprender first, then Jogar, Desafios and Amistoso, and for a new way to play against the computer: "Montar partida", a secondary button on the setup of a game. "Ao iniciar ele entrega o tabuleiro e deixa mover quaisquer peças (tem q ter uma area pra descartar peças) e então pode apertar o Iniciar. O resto é igual, só não mostra o meu rating no topo." Abandoning asks first: before the first move, saying the position is not saved; after it, with "Reiniciar" beside "Continuar jogando" and "Abandonar".

- **On the device only.** A game set up on the board is played like one with no connection (section 29): kept on the device until it ends, never sent, never rated, with no history and no analysis. Saving it would have meant a starting FEN on `games` and every reader of a game's moves (replay, the API, the PGN, the analysis, the backup) learning to start from it, for games that count for nothing; the dialog's own sentence, "A posição montada não fica salva", says as much.
- **The pieces of one set.** Pieces move anywhere and leave the board, and come back from the discard area; none are added, as over a real board. "Só os reis" is there because building an ending from the initial position would mean taking 28 pieces off one by one.
- **Checked before it starts.** "Iniciar" stays off, with the reason under the board, while a king is missing, a pawn stands on the first or last rank, the side not to move is in check, or the side to move is already mated, stalemated or left with no mating material. Castling is allowed where king and rook stand on their squares; en passant never is.
- **Who moves first** is a choice of its own, Brancas or Pretas, apart from "Suas peças" on the setup, so the position is the same whichever side the player takes; with Black first the move list starts "1. …".
- **Abandoning** goes back to the setup, since there is no loss to record. "Reiniciar" starts the same position with the same side and level, and the result offers it too, where a saved game offers "Ver análise".
- **Dragging from beside the board.** react-chessboard's `SparePiece` only drags onto a board inside the same `ChessboardProvider`, so `Board` now always renders one and takes its `children` inside it; nothing changes for the other boards, since `Chessboard` built that same provider itself. A draggable never gets a click from a tap (dnd-kit takes the touch), so the discard area reads its taps off the touch, as react-chessboard does for its squares.
- **Checked:** `e2e:setup`, new and in CI: taps, mouse and finger drags, the checks before starting, the game against the engine from the set-up position, a reload, the dialog with and without "Reiniciar", the result, Black first, and the account never hearing of any of it. The FEN and the reasons are validator cases (`ONLY=montar`).

## 32. Analysing the games played on the device

Right after section 31, Mário asked "Ao finalizar não conseguimos ter análise?". The analysis already ran in the browser (section 18); only saving it needed the server. So the games played on the device, set up on the board or with no connection, get it too, and still send nothing.

- **The last one, on the device.** Finishing a local game keeps it under a key of its own, apart from the open game; its review reads it from there and the analysis is saved into it. One is enough: the end of the game offers "Ver análise", and the next local game to end takes its place. A list of them would be a second history beside the server's, with its own limits and cleanup, for games that count for nothing. Signing out forgets it with the open game.
- **Its own address.** The review is at `/partidas/local-…`, so a reload keeps it; the pattern joins `CLIENT_PATHS`, and the review is one of the screens the offline shell shows. Any other local id answers "Partida não encontrada", as the server does for a game it does not know.
- **Black first.** A position set up with Black to move broke three assumptions that came from every game starting at the initial position: the mover of a ply came from its parity (`moverAt` now takes the side that moved first, read off the FEN), the move numbers started at 1 with White (`moveNumber` reads them off the FEN, for the move list, the review and the PGN), and the PGN had no starting position (the `SetUp` and `FEN` tags of the PGN standard, sections 9.7.1 and 9.7.2).
- **Rejogar.** A study copies the first moves of a game the server keeps, which a local game is not. From a local game it is a game set up from the position picked, the dialog says it stays on the device, and the title says " · posição montada".
- **Checked:** `e2e:setup` mates twice from the set-up position, opens the analysis from the result, checks it in the review and after a reload, copies the PGN with its FEN, and plays "Rejogar" from Black's reply; `e2e:offline` analyses the game played with no connection and reloads the review offline. Validator cases under `ONLY=montar`: move numbers, a judgement and the PGN of a game where Black moves first.
