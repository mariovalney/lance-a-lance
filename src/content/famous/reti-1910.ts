import type { FamousGame } from "@/content/famous/types";

export const RETI: FamousGame = {
  id: "reti-tartakower-1910",
  title: "Réti x Tartakower",
  white: "Richard Réti",
  black: "Savielly Tartakower",
  place: "Viena",
  year: 1910,
  result: "1-0",
  side: "w",
  summary: "Um sacrifício de dama e um xeque duplo decidem em onze lances.",
  intro:
    "Dois mestres que mais tarde mudariam o jogo das aberturas, numa partida de onze lances. As pretas ganham um cavalo, e no lance seguinte Réti entrega a dama para dar um xeque duplo. Repare no roque grande do lance 8: é ele que põe a torre na coluna `d`.",
  source: { label: "Double check, na Wikipedia", href: "https://en.wikipedia.org/wiki/Double_check" },
  moves: [
    { san: "e4", text: "Réti abre com o peão do rei." },
    { san: "c6", text: "É a Defesa Caro-Kann. O peão de `c6` prepara o avanço para `d5`, que vai atacar `e4` com apoio." },
    { san: "d4", text: "As brancas põem um segundo peão no centro." },
    { san: "d5", text: "Agora o peão de `e4` está atacado." },
    { san: "Nc3", text: "O cavalo sai e defende `e4`." },
    { san: "dxe4", text: "As pretas trocam o peão central." },
    { san: "Nxe4", text: "O cavalo retoma e fica no centro." },
    { san: "Nf6", text: "O cavalo preto ataca o de `e4` e oferece a troca." },
    {
      san: "Qd3",
      text: "Réti não troca: defende o cavalo com a dama. Ela sai cedo e fica na coluna `d`, atrás do peão de `d4` e de frente para a dama preta.",
    },
    { san: "e5", text: "As pretas oferecem um peão para abrir o centro. É arriscado com o rei ainda em `e8`." },
    { san: "dxe5", text: "Réti aceita, e a coluna `d` se abre entre as duas damas.", arrows: [{ from: "d3", to: "d8", tone: "hint" }] },
    {
      san: "Qa5+",
      text: "A dama preta evita a troca, dá xeque e vai buscar o peão de `e5` pelo outro lado. Trocar as damas em `d3` era o caminho tranquilo.",
    },
    { san: "Bd2", text: "O bispo tapa o xeque e sai de casa no mesmo lance." },
    {
      san: "Qxe5",
      text: "A dama recupera o peão. O cavalo de `e4` está atacado duas vezes, pela dama e pelo cavalo de `f6`, e defendido uma vez.",
      arrows: [
        { from: "e5", to: "e4", tone: "hint" },
        { from: "f6", to: "e4", tone: "hint" },
      ],
    },
    {
      san: "O-O-O",
      text: "Réti deixa o cavalo atacado e faz o roque grande. A torre chega a `d1`, e a coluna `d` está aberta até `d8`, a casa ao lado do rei preto.",
      arrows: [{ from: "d1", to: "d8", tone: "hint" }],
    },
    {
      san: "Nxe4",
      text: "O cavalo toma o cavalo. Parece uma peça a mais, mas a dama preta saiu de `d8` e agora só o rei cuida dessa casa.",
    },
    {
      san: "Qd8+",
      text: "Réti entrega a dama com xeque. O rei é obrigado a tomar: nenhuma outra peça preta alcança `d8`, e `e7` está atacada pela dama.",
    },
    { san: "Kxd8", text: "Forçado. O rei está agora na coluna da torre, com o bispo de `d2` no meio." },
    {
      san: "Bg5+",
      text: "O bispo sai de `d2` com xeque e, ao sair, abre a coluna para a torre: são dois xeques ao mesmo tempo, o xeque duplo. Contra ele não adianta tapar nem capturar, só o rei pode se mexer.",
      arrows: [
        { from: "g5", to: "d8", tone: "hint" },
        { from: "d1", to: "d8", tone: "hint" },
      ],
      lines: [{ title: "E se 10...Ke8?", from: "after", moves: ["Ke8", "Rd8#"] }],
    },
    { san: "Kc7", text: "O rei foge para `c7`. Em `e8`, a torre dava mate em `d8`." },
    {
      san: "Bd8#",
      text: "O bispo volta para `d8`, protegido pela torre, e é mate. O rei não pode ir para `b6`, na mesma diagonal do bispo, nem para `d6` ou `d7`, na coluna da torre; as outras casas estão ocupadas pelas próprias peças pretas.",
      marks: { b6: "bad", d6: "bad", d7: "bad" },
    },
  ],
};
