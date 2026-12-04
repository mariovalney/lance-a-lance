import type { FamousGame } from "@/content/famous/types";

export const LEGAL: FamousGame = {
  id: "legal-1750",
  title: "O mate de Légal",
  white: "Légal de Kermeur",
  black: "Saint Brie",
  place: "Paris",
  year: 1750,
  result: "1-0",
  start: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1",
  side: "w",
  topic: "armadilhas",
  intro:
    "A partida mais antiga da lista. Légal dava vantagem ao adversário e jogava sem a torre de `a1`. Ele arma uma cravada que não segura nada: o cavalo cravado sai assim mesmo, e quem toma a dama leva mate de três peças menores. Historiadores desconfiam que a ordem dos lances foi arrumada depois; esta é a versão que os livros publicam.",
  source: { label: "Legal Trap, na Wikipedia", href: "https://en.wikipedia.org/wiki/Legal_Trap" },
  moves: [
    {
      san: "e4",
      text: "Légal abre com o peão do rei. A torre de `a1` não está no tabuleiro: as pretas começam com uma torre a mais.",
      marks: { a1: "hint" },
    },
    { san: "e5", text: "As pretas respondem no centro." },
    { san: "Nf3", text: "O cavalo ataca o peão de `e5`.", arrows: [{ from: "f3", to: "e5", tone: "hint" }] },
    { san: "d6", text: "O peão defende `e5`." },
    { san: "Bc4", text: "O bispo mira `f7`, a casa que só o rei defende.", arrows: [{ from: "c4", to: "f7", tone: "hint" }] },
    {
      san: "Bg4",
      text: "O bispo crava o cavalo de `f3`: se o cavalo sair, a dama de `d1` fica atacada.",
      arrows: [{ from: "g4", to: "d1", tone: "hint" }],
    },
    { san: "Nc3", text: "O outro cavalo sai. De `c3` ele alcança `d5`, perto do rei preto." },
    { san: "g6", text: "As pretas preparam o bispo em `g7` e não veem o perigo. O natural era tirar o cavalo de `b8`." },
    {
      san: "Nxe5",
      text: "O cavalo cravado sai e toma o peão, deixando a dama atacada. Se o bispo tomar a dama, as peças menores brancas dão mate em dois lances. Se o peão tomar o cavalo, a dama toma o bispo de `g4`, que ficou sem defesa.",
      arrows: [
        { from: "g4", to: "d1", tone: "hint" },
        { from: "c4", to: "f7", tone: "hint" },
        { from: "e5", to: "f7", tone: "hint" },
      ],
      lines: [{ title: "E se 5...dxe5?", from: "after", moves: ["dxe5", "Qxg4"] }],
    },
    { san: "Bxd1", text: "O bispo toma a dama. As pretas ficam com dama e torre a mais, e levam mate." },
    {
      san: "Bxf7+",
      text: "O bispo toma em `f7` com xeque, protegido pelo cavalo de `e5`. O rei só tem uma casa, `e7`.",
    },
    { san: "Ke7", text: "Forçado." },
    {
      san: "Nd5#",
      text: "O outro cavalo dá mate em `d5`. O cavalo de `e5` cobre `d7` e protege o bispo, o bispo cobre `e6` e `e8`, e o cavalo de `d5` cobre `f6`. As outras casas estão ocupadas pelas peças pretas.",
      marks: { d7: "bad", e6: "bad", e8: "bad", f6: "bad" },
    },
  ],
};
