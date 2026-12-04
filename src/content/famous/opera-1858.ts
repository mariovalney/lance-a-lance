import type { FamousGame } from "@/content/famous/types";

export const OPERA: FamousGame = {
  id: "opera-1858",
  title: "A partida da Ópera",
  white: "Paul Morphy",
  black: "Duque de Brunswick e Conde Isouard",
  place: "Paris",
  year: 1858,
  result: "1-0",
  side: "w",
  summary: "Desenvolvimento rápido contra peças paradas, até o mate com duas peças.",
  intro:
    "Morphy jogou esta partida num camarote da Ópera de Paris, durante o espetáculo, contra dois nobres que decidiam juntos cada lance das pretas. Ela é usada até hoje para ensinar desenvolvimento: a cada lance, conte quantas peças de cada lado já saíram de casa.",
  source: { label: "Opera Game, na Wikipedia", href: "https://en.wikipedia.org/wiki/Opera_Game" },
  moves: [
    { san: "e4", text: "Morphy abre com o peão do rei: ocupa o centro e libera a dama e o bispo de `f1`." },
    { san: "e5", text: "As pretas respondem do mesmo jeito e disputam o centro." },
    { san: "Nf3", text: "O cavalo sai para a casa natural e já ataca o peão de `e5`.", arrows: [{ from: "f3", to: "e5", tone: "hint" }] },
    { san: "d6", text: "O peão defende `e5`. É a Defesa Philidor: sólida, mas fecha o caminho do bispo de `f8`." },
    { san: "d4", text: "Morphy ataca `e5` mais uma vez, agora com um peão, e abre a diagonal do bispo de `c1`." },
    {
      san: "Bg4",
      text: "O bispo crava o cavalo: se o cavalo sair de `f3`, a dama de `d1` fica exposta. Desenvolver o cavalo para `f6` era mais simples.",
      arrows: [{ from: "g4", to: "d1", tone: "hint" }],
    },
    { san: "dxe5", text: "Morphy toma o peão de `e5`. O bispo de `g4` está sozinho, sem nenhuma peça preta que o defenda." },
    {
      san: "Bxf3",
      text: "O bispo se troca pelo cavalo. Se as pretas retomassem com o peão em `e5`, as damas se trocariam e o cavalo, livre da cravada, entraria em `e5` atacando `f7` e o bispo de `g4`.",
      lines: [{ title: "E se 4...dxe5?", from: "before", moves: ["dxe5", "Qxd8+", "Kxd8", "Nxe5"] }],
    },
    { san: "Qxf3", text: "A dama retoma e chega a `f3` já em jogo. As pretas trocaram o único bispo que tinham desenvolvido." },
    { san: "dxe5", text: "Agora sim as pretas recuperam o peão. O material está igual, mas as brancas ficaram com os dois bispos, que ganham força com o tabuleiro aberto." },
    {
      san: "Bc4",
      text: "O bispo sai mirando `f7`, a mesma casa que a dama já mira. A ameaça é a dama tomar em `f7` com mate.",
      arrows: [
        { from: "f3", to: "f7", tone: "hint" },
        { from: "c4", to: "f7", tone: "hint" },
      ],
    },
    {
      san: "Nf6",
      text: "O cavalo entra em `f6`, entre a dama e `f7`, e para o mate. Só que agora `b7` não tem nenhum defensor, e `f7` tem só o rei. Defender com a dama em `f6` era melhor.",
    },
    {
      san: "Qb3",
      text: "A dama vai para trás do bispo, na diagonal que termina em `f7`, e ataca ao mesmo tempo o peão de `b7`. São dois alvos de uma vez.",
      arrows: [
        { from: "c4", to: "f7", tone: "hint" },
        { from: "b3", to: "b7", tone: "hint" },
      ],
    },
    { san: "Qe7", text: "A dama defende `f7`. O peão de `b7` fica sem defesa, e o bispo de `f8` fica preso atrás da dama." },
    {
      san: "Nc3",
      text: "Morphy podia ganhar o peão de `b7`, mas a dama preta daria xeque em `b4` e as damas se trocariam. Ele prefere pôr mais uma peça em jogo e manter as damas no tabuleiro.",
      lines: [{ title: "E se 8.Qxb7?", from: "before", moves: ["Qxb7", "Qb4+", "Qxb4", "Bxb4+"] }],
    },
    { san: "c6", text: "O peão toma conta de `b5` e `d5`, as casas por onde o cavalo de `c3` entraria." },
    {
      san: "Bg5",
      text: "O último bispo sai e crava o cavalo de `f6` na dama de `e7`. Conte: as brancas têm dama, dois bispos e cavalo em jogo; as pretas, só a dama e um cavalo.",
      arrows: [{ from: "g5", to: "e7", tone: "hint" }],
    },
    {
      san: "b5",
      text: "As pretas atacam o bispo com um peão em vez de desenvolver. O rei continua em `e8`, e o cavalo de `b8` e as duas torres nem se mexeram. Esse lance abre linhas perto do rei preto.",
    },
    {
      san: "Nxb5",
      text: "Em vez de recuar o bispo, Morphy entrega o cavalo por dois peões. O que ele quer são linhas abertas até o rei preto, antes que ele saia do centro.",
    },
    { san: "cxb5", text: "As pretas aceitam. A diagonal de `b5` até `e8` ficou aberta." },
    { san: "Bxb5+", text: "Xeque. Para se defender, as pretas precisam pôr uma peça em `d7`, e qualquer uma que for para lá fica cravada." },
    {
      san: "Nbd7",
      text: "O cavalo tapa o xeque e fica cravado: se sair de `d7`, o rei fica em xeque.",
      arrows: [{ from: "b5", to: "e8", tone: "hint" }],
    },
    {
      san: "O-O-O",
      text: "O roque grande põe o rei em segurança e, no mesmo lance, leva a torre para a coluna `d`. Agora bispo e torre atacam o cavalo cravado.",
      arrows: [
        { from: "b5", to: "d7", tone: "hint" },
        { from: "d1", to: "d7", tone: "hint" },
      ],
    },
    { san: "Rd8", text: "A torre reforça a defesa de `d7`." },
    {
      san: "Rxd7",
      text: "A torre toma o cavalo, sabendo que vai ser capturada. Morphy troca material por tempo: a torre preta que retomar fica cravada no lugar do cavalo.",
    },
    { san: "Rxd7", text: "A torre retoma e agora é ela que está cravada pelo bispo.", arrows: [{ from: "b5", to: "e8", tone: "hint" }] },
    {
      san: "Rd1",
      text: "A torre de `h1` vem para a coluna `d`, e a torre cravada recebe mais um ataque. Era a última peça branca que faltava pôr em jogo.",
      arrows: [
        { from: "b5", to: "d7", tone: "hint" },
        { from: "d1", to: "d7", tone: "hint" },
      ],
    },
    { san: "Qe6", text: "A dama sai de `e7` e solta o cavalo de `f6`, que não está mais cravado. Ela também oferece a troca de damas na diagonal até `b3`." },
    {
      san: "Bxd7+",
      text: "O bispo toma a torre com xeque. Se o cavalo de `f6` retomar, a diagonal de `g5` até `d8` fica aberta.",
      arrows: [{ from: "g5", to: "d8", tone: "hint" }],
    },
    {
      san: "Nxd7",
      text: "O cavalo retoma, e isso permite mate em dois lances. Retomando com a dama, as pretas perdiam material, mas continuavam jogando.",
      arrows: [{ from: "g5", to: "d8", tone: "hint" }],
    },
    {
      san: "Qb8+",
      text: "A dama se entrega com xeque. O cavalo é obrigado a tomar, e com isso sai de `d7`, a casa que tapava a coluna `d`.",
    },
    { san: "Nxb8", text: "Forçado. A coluna `d` está livre para a torre." },
    {
      san: "Rd8#",
      text: "A torre dá xeque em `d8`, protegida pelo bispo de `g5`, e é mate: `d7` e `e7` estão atacadas, `f7` e `f8` estão ocupadas pelas peças pretas. No fim, a torre de `h8` e o bispo de `f8` das pretas nunca saíram de casa.",
      arrows: [{ from: "g5", to: "d8", tone: "good" }],
    },
  ],
};
