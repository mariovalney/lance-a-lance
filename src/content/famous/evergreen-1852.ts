import type { FamousGame } from "@/content/famous/types";

export const EVERGREEN: FamousGame = {
  id: "sempre-viva-1852",
  title: "A Sempre-Viva",
  white: "Adolf Anderssen",
  black: "Jean Dufresne",
  place: "Provavelmente Berlim",
  year: 1852,
  result: "1-0",
  side: "w",
  topic: "xeques",
  intro:
    "Adolf Anderssen, o mesmo da Imortal, oferece um peão na abertura e ataca o rei preto, que ficou no centro. O nome veio de Steinitz, que chamou o lance 19 de uma sempre-viva na coroa de louros de Anderssen. No fim há um xeque duplo: tomar uma das peças que dão xeque não adianta, porque a outra continua.",
  source: { label: "Evergreen Game, na Wikipedia", href: "https://en.wikipedia.org/wiki/Evergreen_Game" },
  moves: [
    { san: "e4", text: "Anderssen abre com o peão do rei." },
    { san: "e5", text: "As pretas respondem no centro." },
    { san: "Nf3", text: "O cavalo ataca o peão de `e5`.", arrows: [{ from: "f3", to: "e5", tone: "hint" }] },
    { san: "Nc6", text: "O cavalo defende." },
    { san: "Bc4", text: "O bispo mira `f7`, a casa que só o rei defende.", arrows: [{ from: "c4", to: "f7", tone: "hint" }] },
    { san: "Bc5", text: "O bispo preto mira `f2`.", arrows: [{ from: "c5", to: "f2", tone: "hint" }] },
    {
      san: "b4",
      text: "É o Gambito Evans: Anderssen oferece um peão para ganhar tempo. Se o bispo tomar, o peão de `c3` o expulsa e ainda prepara `d4`.",
      arrows: [{ from: "b4", to: "c5", tone: "hint" }],
    },
    { san: "Bxb4", text: "As pretas aceitam o peão." },
    { san: "c3", text: "O peão ataca o bispo e prepara `d4`.", arrows: [{ from: "c3", to: "b4", tone: "hint" }] },
    { san: "Ba5", text: "O bispo recua para `a5`, de onde continua mirando `c3`." },
    { san: "d4", text: "Dois peões no centro. Se as pretas tomarem, as linhas se abrem para as peças brancas, que saíram primeiro." },
    {
      san: "exd4",
      text: "As pretas tomam. Na época ninguém conhecia a alternativa mais firme: segurar `e5` com o peão em `d6`.",
    },
    { san: "O-O", text: "O rei vai para o roque, e a torre se aproxima do centro." },
    {
      san: "d3",
      text: "Dufresne devolve o peão para atrasar as brancas: com o peão ainda em `c3`, o cavalo de `b1` não tem a sua melhor casa, e tomar o peão de `d3` custa um lance. Hoje o lance é considerado inferior.",
    },
    {
      san: "Qb3",
      text: "A dama mira `f7` junto com o bispo de `c4`: duas peças contra uma casa que só o rei defende.",
      arrows: [
        { from: "b3", to: "f7", tone: "hint" },
        { from: "c4", to: "f7", tone: "hint" },
      ],
    },
    { san: "Qf6", text: "A dama defende `f7`." },
    {
      san: "e5",
      text: "O peão ataca a dama. Ele não pode ser tomado: se o cavalo tomar em `e5`, a torre vai para `e1`, a coluna se abre contra o rei preto e as brancas ganham material.",
      arrows: [{ from: "e5", to: "f6", tone: "hint" }],
      lines: [{ title: "E se 9...Nxe5?", from: "after", moves: ["Nxe5", "Re1", "d6", "Bg5", "Qg6", "Nxe5", "dxe5", "Rxe5+"] }],
    },
    { san: "Qg6", text: "A dama sai do ataque e, de `g6`, defende o peão de `d3`.", arrows: [{ from: "g6", to: "d3", tone: "hint" }] },
    {
      san: "Re1",
      text: "A torre defende o peão de `e5`. Matthew Sadler, que revisou a partida com a ajuda de motores, prefere a torre em `d1`.",
    },
    { san: "Nge7", text: "O cavalo sai para `e7`, e o rei preto prepara o roque." },
    { san: "Ba3", text: "O bispo mira o cavalo de `e7`.", arrows: [{ from: "a3", to: "e7", tone: "hint" }] },
    {
      san: "b5",
      text: "Em vez de se defender, Dufresne oferece um peão para trazer a torre de `a8` à coluna `b` atacando a dama. Sadler acha que as pretas ficariam melhor com o peão em `d5`.",
    },
    { san: "Qxb5", text: "A dama toma o peão." },
    { san: "Rb8", text: "A torre ataca a dama.", arrows: [{ from: "b8", to: "b5", tone: "hint" }] },
    {
      san: "Qa4",
      text: "A dama recua e ataca o bispo de `a5`. As pretas não podem rocar: o bispo de `a3` tomaria o cavalo de `e7`, e o cavalo de `c6` não consegue defender o cavalo e o bispo ao mesmo tempo.",
      arrows: [
        { from: "a4", to: "a5", tone: "hint" },
        { from: "a3", to: "e7", tone: "hint" },
      ],
    },
    { san: "Bb6", text: "O bispo sai do ataque." },
    { san: "Nbd2", text: "O último cavalo branco sai, a caminho de `e4`." },
    { san: "Bb7", text: "O bispo sai, mas a hora era de rocar." },
    {
      san: "Ne4",
      text: "O cavalo chega perto do rei preto, de onde pode saltar para `f6` ou `d6`.",
      arrows: [
        { from: "e4", to: "f6", tone: "hint" },
        { from: "e4", to: "d6", tone: "hint" },
      ],
    },
    {
      san: "Qf5",
      text: "A dama ataca o cavalo, mas fica na diagonal de `d3`. Quando o bispo tomar o peão, o cavalo pode sair com xeque e descobrir o ataque à dama, que terá de se mexer de novo: um lance perdido. Lasker indicava avançar o peão para `d2`.",
    },
    {
      san: "Bxd3",
      text: "O bispo toma o peão e fica atrás do cavalo, na diagonal da dama. Se o cavalo sair com xeque em `d6` ou `f6`, a dama fica atacada.",
      arrows: [
        { from: "d3", to: "f5", tone: "hint" },
        { from: "e4", to: "d6", tone: "hint" },
      ],
    },
    { san: "Qh5", text: "A dama sai e mira o cavalo de `f3`.", arrows: [{ from: "h5", to: "f3", tone: "hint" }] },
    {
      san: "Nf6+",
      text: "Anderssen entrega o cavalo com xeque: depois da troca, o peão chega a `f6` e ataca o cavalo de `e7`. É espetacular, mas Sadler mostra que o lance joga fora uma posição ganha. Recuar o cavalo para `g3` ganhava material de um jeito mais simples.",
    },
    { san: "gxf6", text: "As pretas tomam. A coluna `g` se abre, e é a torre preta que vai usá-la." },
    {
      san: "exf6",
      text: "O peão retoma e ataca o cavalo de `e7`. O cavalo está cravado pela torre de `e1`: se sair, o rei preto fica em xeque.",
      arrows: [
        { from: "f6", to: "e7", tone: "hint" },
        { from: "e1", to: "e8", tone: "hint" },
      ],
    },
    {
      san: "Rg8",
      text: "A torre vai para a coluna aberta e crava o peão de `g2` contra o rei branco.",
      arrows: [{ from: "g8", to: "g1", tone: "hint" }],
    },
    {
      san: "Rad1",
      text: "Anderssen não se defende: põe a outra torre de frente para o peão de `d7` e prepara um mate. Lasker elogiou o lance e depois o criticou, achando que o bispo em `e4` ganhava mais fácil. Análises publicadas em 1975 mostraram que esse caminho levava ao empate.",
      arrows: [{ from: "d1", to: "d7", tone: "hint" }],
    },
    {
      san: "Qxf3",
      text: "A dama toma o cavalo. O peão de `g2` não pode tomá-la, porque está cravado, e ela ameaça mate em `g2`. \"Quem jogaria outra coisa aqui?\", escreveu Paul Lipke em 1898. Mas a vez é das brancas, e elas dão mate antes.",
      arrows: [
        { from: "f3", to: "g2", tone: "hint" },
        { from: "g8", to: "g2", tone: "hint" },
      ],
    },
    {
      san: "Rxe7+",
      text: "A torre toma o cavalo com xeque. Se o cavalo de `c6` retomar, ele sai da diagonal entre a dama de `a4` e o peão de `d7`.",
      arrows: [{ from: "a4", to: "d7", tone: "hint" }],
    },
    {
      san: "Nxe7",
      text: "O cavalo retoma, e a diagonal da dama até `d7` fica aberta. Com o rei em `d8`, as pretas resistiriam mais.",
      arrows: [{ from: "a4", to: "d7", tone: "hint" }],
    },
    {
      san: "Qxd7+",
      text: "Anderssen entrega a dama. Se o rei fugir para `f8`, a dama toma em `e7` com mate. O rei tem de tomar.",
      lines: [{ title: "E se 21...Kf8?", from: "after", moves: ["Kf8", "Qxe7#"] }],
    },
    { san: "Kxd7", text: "O rei toma a dama e fica na coluna da torre de `d1`, com o bispo de `d3` no meio." },
    {
      san: "Bf5+",
      text: "O bispo sai de `d3` com xeque e abre a coluna para a torre: xeque duplo. As duas peças podem ser tomadas, mas tomar uma não basta, porque a outra continua dando xeque. Só o rei pode se mexer.",
      arrows: [
        { from: "f5", to: "d7", tone: "hint" },
        { from: "d1", to: "d7", tone: "hint" },
      ],
    },
    {
      san: "Ke8",
      text: "O rei volta para `e8`. Em `c6`, levaria mate do bispo em `d7`.",
      lines: [{ title: "E se 22...Kc6?", from: "before", moves: ["Kc6", "Bd7#"] }],
    },
    { san: "Bd7+", text: "O bispo dá xeque de novo, agora protegido pela torre de `d1`." },
    { san: "Kf8", text: "O rei vai para `f8`. Algumas fontes dão o rei em `d8`; o mate é o mesmo." },
    {
      san: "Bxe7#",
      text: "O bispo de `a3` toma o cavalo com mate, protegido pelo peão de `f6`. O peão cobre `g7`, o bispo de `d7` cobre `e8`, e `f7` e `g8` estão ocupadas por peças pretas. Não se sabe se esses últimos lances foram jogados ou se Anderssen anunciou o mate, como era costume na época.",
      marks: { e8: "bad", g7: "bad" },
    },
  ],
};
