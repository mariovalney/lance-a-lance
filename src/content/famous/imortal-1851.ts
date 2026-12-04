import type { FamousGame } from "@/content/famous/types";

export const IMORTAL: FamousGame = {
  id: "imortal-1851",
  title: "A Imortal",
  white: "Adolf Anderssen",
  black: "Lionel Kieseritzky",
  place: "Londres",
  year: 1851,
  result: "1-0",
  side: "w",
  summary: "Anderssen entrega um bispo, as duas torres e a dama, e dá mate com as peças menores.",
  intro:
    "Uma partida amistosa, jogada num intervalo do torneio de Londres de 1851. Anderssen entrega um bispo, as duas torres e a dama, e dá mate com as três peças menores que sobraram. Vários lances não resistem ao computador, mas a partida mostra o xadrez da época: desenvolver rápido, atacar o rei e deixar o material para depois.",
  source: { label: "Immortal Game, na Wikipedia", href: "https://en.wikipedia.org/wiki/Immortal_Game" },
  moves: [
    { san: "e4", text: "Anderssen abre com o peão do rei." },
    { san: "e5", text: "As pretas respondem no centro." },
    {
      san: "f4",
      text: "O Gambito do Rei: Anderssen oferece o peão de `f4` para tirar o peão preto do centro e abrir a coluna `f`.",
      arrows: [{ from: "e5", to: "f4", tone: "hint" }],
    },
    { san: "exf4", text: "Kieseritzky aceita o peão." },
    {
      san: "Bc4",
      text: "O bispo vai direto para a diagonal de `f7`, antes do cavalo de `g1`. Com o cavalo ainda em casa, a dama preta pode dar xeque em `h4`.",
    },
    { san: "Qh4+", text: "Xeque. Tapar com o peão em `g3` abriria o rei de vez, e Anderssen prefere andar com ele." },
    {
      san: "Kf1",
      text: "O rei vai para `f1` e perde o direito de rocar. Em troca, a dama preta saiu cedo e vai ser atacada pelas peças brancas que entrarem em jogo.",
    },
    {
      san: "b5",
      text: "As pretas oferecem um peão para tirar o bispo da diagonal de `f7`. Hoje esse lance é considerado duvidoso.",
      arrows: [{ from: "c4", to: "f7", tone: "hint" }],
    },
    { san: "Bxb5", text: "Anderssen aceita. O bispo deixa a diagonal de `f7`, mas as brancas ficam com o peão a mais." },
    { san: "Nf6", text: "O cavalo sai e ataca o peão de `e4`." },
    { san: "Nf3", text: "O cavalo entra em jogo e ataca a dama de `h4`, que precisa sair.", arrows: [{ from: "f3", to: "h4", tone: "hint" }] },
    { san: "Qh6", text: "A dama recua e continua defendendo o peão de `f4`." },
    { san: "d3", text: "O peão defende `e4` e abre caminho para o bispo de `c1`." },
    {
      san: "Nh5",
      text: "O cavalo vai para a borda para defender `f4` e ameaçar um xeque em `g3`, atacando o rei e a torre. Só que, na borda, ele alcança poucas casas e não desenvolve nada de novo.",
    },
    { san: "Nh4", text: "O cavalo branco vai para `h4`, a caminho de `f5`, de onde vai atacar a dama em `h6`." },
    {
      san: "Qg5",
      text: "A dama ataca o cavalo de `h4` e o peão de `g2`. Kieseritzky escreveu depois que era melhor `g6`, para tirar a casa `f5` do cavalo.",
    },
    { san: "Nf5", text: "O cavalo sai do ataque e chega a `f5`, uma casa forte de onde as pretas vão ter dificuldade para tirá-lo." },
    {
      san: "c6",
      text: "O peão ataca o bispo e fecha a diagonal de `b5` até `e8`, que prendia o peão de `d7`.",
      arrows: [{ from: "c6", to: "b5", tone: "hint" }],
    },
    {
      san: "g4",
      text: "Anderssen deixa o bispo atacado e ataca o cavalo de `h5` com o peão. Os comentaristas marcam o lance como erro, mas ele mostra o plano: avançar os peões da ala do rei contra a dama preta.",
    },
    { san: "Nf6", text: "O cavalo volta para `f6`." },
    {
      san: "Rg1",
      text: "A torre defende o peão de `g4` e deixa o bispo de `b5` para ser tomado. Se as pretas tomarem, a dama fica cercada pelos peões brancos.",
    },
    {
      san: "cxb5",
      text: "As pretas ganham o bispo. Robert Hübner considera este o erro decisivo: as pretas ficam com uma peça a mais, mas a dama vai ficar sem casas, e nenhuma outra peça preta está em jogo.",
    },
    { san: "h4", text: "O peão ataca a dama. Ele está protegido pelo cavalo de `f5`.", arrows: [{ from: "h4", to: "g5", tone: "hint" }] },
    { san: "Qg6", text: "A dama recua para `g6`." },
    { san: "h5", text: "O peão volta a atacar a dama." },
    { san: "Qg5", text: "A dama volta para `g5`. Ela tem cada vez menos casas." },
    {
      san: "Qf3",
      text: "A dama branca entra e cria duas ameaças: o bispo toma em `f4` e prende a dama preta, ou o peão vai para `e5`, ataca o cavalo e abre a diagonal da dama até a torre de `a8`.",
      arrows: [
        { from: "c1", to: "f4", tone: "hint" },
        { from: "f3", to: "a8", tone: "hint" },
      ],
    },
    { san: "Ng8", text: "O cavalo volta para casa e evita as duas ameaças. Agora a única peça preta fora do lugar é a dama." },
    { san: "Bxf4", text: "O bispo toma o peão de `f4` e ataca a dama de novo." },
    { san: "Qf6", text: "A dama vai para `f6`, de olho no peão de `b2` e na torre de `a1`, pela diagonal longa.", arrows: [{ from: "f6", to: "a1", tone: "hint" }] },
    { san: "Nc3", text: "O cavalo sai e fecha a diagonal da dama preta." },
    { san: "Bc5", text: "O bispo sai e ataca a torre de `g1`.", arrows: [{ from: "c5", to: "g1", tone: "hint" }] },
    {
      san: "Nd5",
      text: "Anderssen não salva a torre. O cavalo ataca a dama e ameaça um garfo em `c7`, no rei e na torre de `a8`. Ao sair de `c3`, ele também reabre a diagonal até `b2`.",
      arrows: [
        { from: "d5", to: "f6", tone: "hint" },
        { from: "d5", to: "c7", tone: "hint" },
      ],
    },
    { san: "Qxb2", text: "A dama toma o peão de `b2` e ameaça tomar a torre de `a1` com xeque." },
    {
      san: "Bd6",
      text: "O lance mais famoso da partida. O bispo vai para `d6`, de onde controla `c7`, `e7` e `f8`, casas em volta do rei preto, e Anderssen deixa as duas torres para serem tomadas. Hübner aponta que havia jeitos de vencer sem entregar tanto.",
      marks: { c7: "hint", e7: "hint", f8: "hint" },
    },
    {
      san: "Bxg1",
      text: "O bispo toma a torre de `g1`. Steinitz mostrou depois que era melhor dar primeiro o xeque em `a1`: as brancas continuavam melhor, mas a defesa durava mais.",
      lines: [{ title: "E se 18...Qxa1+?", from: "before", moves: ["Qxa1+", "Ke2", "Qb2", "Kd2", "Bxg1"] }],
    },
    {
      san: "e5",
      text: "O peão avança e fecha a diagonal da dama preta, que não volta mais para defender `g7`. A ameaça é o cavalo tomar em `g7` com xeque e o bispo dar mate em `c7`.",
      arrows: [
        { from: "f5", to: "g7", tone: "hint" },
        { from: "d6", to: "c7", tone: "hint" },
      ],
    },
    { san: "Qxa1+", text: "A dama toma a outra torre com xeque. Anderssen já entregou um bispo e as duas torres." },
    {
      san: "Ke2",
      text: "O rei sai do xeque. As pretas têm muito material a mais, mas só a dama e o bispo saíram de casa, e os dois estão longe do rei preto.",
    },
    {
      san: "Na6",
      text: "O cavalo cobre `c7` contra o mate do bispo. Segundo o próprio Kieseritzky, ele abandonou antes disso; os lances até o mate são os que costumam ser publicados.",
    },
    { san: "Nxg7+", text: "O cavalo toma em `g7` com xeque. O rei só tem `d8`: `e7` e `f8` são do bispo." },
    { san: "Kd8", text: "Forçado." },
    {
      san: "Qf6+",
      text: "A dama se entrega em `f6` com xeque. Se o cavalo de `g8` tomar, deixa de cuidar de `e7`.",
      lines: [{ title: "E se 22...Ne7?", from: "after", moves: ["Ne7", "Qxe7#"] }],
    },
    { san: "Nxf6", text: "O cavalo toma a dama." },
    {
      san: "Be7#",
      text: "O bispo dá mate em `e7`, protegido pelo cavalo de `d5`. Com um bispo e dois cavalos, Anderssen cobre cada casa livre em volta do rei com uma peça só: `c7` pelo cavalo de `d5`, `e8` pelo de `g7`.",
      marks: { c7: "bad", e8: "bad" },
    },
  ],
};
