import type { FamousGame } from "@/content/famous/types";

export const DEEP_BLUE: FamousGame = {
  id: "deep-blue-kasparov-1997",
  title: "Deep Blue x Kasparov",
  white: "Deep Blue",
  black: "Garry Kasparov",
  place: "Nova York",
  year: 1997,
  result: "1-0",
  ending: "Kasparov abandona.",
  side: "w",
  topic: "armadilhas",
  intro:
    "O campeão mundial contra o computador da IBM, na última partida de um match de seis. O placar estava empatado. Kasparov avança um peão um lance antes do que manda a teoria, e a máquina entrega um cavalo que os livros já recomendavam. Repare no rei preto: sem roque, ele nunca encontra lugar seguro.",
  source: { label: "Deep Blue versus Kasparov, 1997, Game 6, na Wikipedia", href: "https://en.wikipedia.org/wiki/Deep_Blue_versus_Kasparov,_1997,_Game_6" },
  moves: [
    { san: "e4", text: "Deep Blue abre com o peão do rei." },
    {
      san: "c6",
      text: "Kasparov escolhe a Defesa Caro-Kann, sólida e pouco comum no repertório dele. O peão de `c6` prepara o avanço para `d5`.",
    },
    { san: "d4", text: "As brancas põem um segundo peão no centro." },
    { san: "d5", text: "O peão de `e4` fica atacado." },
    { san: "Nc3", text: "O cavalo defende `e4`." },
    { san: "dxe4", text: "As pretas trocam o peão do centro." },
    { san: "Nxe4", text: "O cavalo retoma e fica no centro." },
    {
      san: "Nd7",
      text: "O cavalo vai para `d7` e prepara o outro em `f6`. Se as brancas trocarem em `f6`, um cavalo retoma e os peões pretos ficam inteiros.",
    },
    {
      san: "Ng5",
      text: "O cavalo mexe pela segunda vez na abertura, contra a regra de não repetir a mesma peça. Em troca, ele mira `f7` e `e6`. O próprio Kasparov já tinha jogado esse lance com as brancas.",
      arrows: [
        { from: "g5", to: "f7", tone: "hint" },
        { from: "g5", to: "e6", tone: "hint" },
      ],
    },
    { san: "Ngf6", text: "O segundo cavalo sai, como planejado." },
    { san: "Bd3", text: "O bispo sai e aponta para a ala do rei preto.", arrows: [{ from: "d3", to: "h7", tone: "hint" }] },
    { san: "e6", text: "O peão abre a diagonal do bispo de `f8`." },
    { san: "N1f3", text: "O cavalo de `g1` sai para `f3`. Ele também defende o de `g5`." },
    {
      san: "h6",
      text: "Kasparov ataca o cavalo de `g5`, mas um lance cedo demais. A teoria manda primeiro o bispo para `d6` e a dama branca para `e2`, e só depois este peão. Na ordem da partida, o cavalo pode se sacrificar em `e6`. Feng-hsiung Hsu, que projetou a máquina, acha que foi de propósito: os programas que Kasparov conhecia não sabiam jogar esse sacrifício.",
      arrows: [{ from: "h6", to: "g5", tone: "hint" }],
    },
    {
      san: "Nxe6",
      text: "O cavalo se entrega em `e6` e ataca a dama. Se o peão de `f7` tomar, o bispo dá xeque em `g6` e o rei preto perde o roque. Pela peça, as brancas recebem só um peão, mas o rei preto fica preso no centro.",
      arrows: [{ from: "e6", to: "d8", tone: "hint" }],
    },
    {
      san: "Qe7",
      text: "Em vez de tomar o cavalo, a dama vai para `e7`. Ela crava o cavalo contra o rei branco em `e1`, e a casa `d8` fica livre para o rei preto. Muitos comentaristas acharam melhor tomar logo.",
      arrows: [{ from: "e7", to: "e1", tone: "hint" }],
    },
    {
      san: "O-O",
      text: "O rei branco sai da coluna `e` e a cravada acaba. Agora a dama não pode tomar o cavalo: a torre iria para `e1` e cravaria a dama contra o rei preto.",
      lines: [{ title: "E se 9...Qxe6?", from: "after", moves: ["Qxe6", "Re1"] }],
    },
    { san: "fxe6", text: "As pretas tomam o cavalo. Estão com uma peça a mais por um peão." },
    {
      san: "Bg6+",
      text: "O bispo dá xeque. O rei vai para `d8`, a casa que a dama liberou. Tapar com a dama em `f7` perderia a dama.",
      arrows: [{ from: "g6", to: "e8", tone: "hint" }],
    },
    { san: "Kd8", text: "O rei sai de `e8` e não pode mais rocar." },
    {
      san: "Bf4",
      text: "O outro bispo sai e toma conta de `c7` e `b8`. Se o bispo preto estivesse em `d6`, como manda a teoria, este lance nem seria possível. As brancas têm um jogo fácil: a dama em `e7` tapa o bispo de `f8`, e o de `c8` mal consegue sair.",
      arrows: [{ from: "f4", to: "b8", tone: "hint" }],
    },
    {
      san: "b5",
      text: "Kasparov ganha espaço na ala da dama e impede o peão branco de chegar a `c4`. Schwartzman, Seirawan e Rajlich criticaram o lance: ele enfraquece os peões pretos e dá às brancas colunas para abrir.",
    },
    { san: "a4", text: "O peão ataca `b5` para abrir a coluna `a`.", arrows: [{ from: "a4", to: "b5", tone: "hint" }] },
    {
      san: "Bb7",
      text: "O bispo sai pela casa que o peão liberou. Raymond Keene achava obrigatório avançar o peão para `b4`, para manter a ala fechada.",
    },
    {
      san: "Re1",
      text: "A torre vai para a coluna `e`, de frente para o peão de `e6` e a dama.",
      arrows: [{ from: "e1", to: "e6", tone: "hint" }],
    },
    { san: "Nd5", text: "O cavalo vai ao centro e ataca o bispo de `f4`.", arrows: [{ from: "d5", to: "f4", tone: "hint" }] },
    { san: "Bg3", text: "O bispo recua e continua mirando `c7`.", arrows: [{ from: "g3", to: "c7", tone: "hint" }] },
    { san: "Kc8", text: "O rei preto foge para a ala da dama, longe da coluna `e`." },
    { san: "axb5", text: "O peão troca em `b5`, e a coluna `a` se abre para a torre branca." },
    { san: "cxb5", text: "O peão retoma, e a coluna `c` fica aberta bem na frente do rei preto." },
    { san: "Qd3", text: "A dama ataca o peão de `b5`.", arrows: [{ from: "d3", to: "b5", tone: "hint" }] },
    { san: "Bc6", text: "O bispo defende o peão." },
    {
      san: "Bf5",
      text: "O bispo ataca `e6`, que já está na mira da torre. Se o peão tomar o bispo, a coluna `e` se abre até a dama. Kasparov não consegue segurar tudo e vai ter de dar a dama por torre e bispo.",
      arrows: [
        { from: "f5", to: "e6", tone: "hint" },
        { from: "e1", to: "e6", tone: "hint" },
      ],
    },
    { san: "exf5", text: "O peão toma o bispo, e a torre passa a atacar a dama.", arrows: [{ from: "e1", to: "e7", tone: "hint" }] },
    { san: "Rxe7", text: "A torre toma a dama." },
    {
      san: "Bxe7",
      text: "O bispo retoma. Na contagem, as pretas têm um ponto a mais. Mesmo assim a posição está perdida: o rei em `c8` tem colunas abertas na frente, e as peças pretas não se ajudam.",
    },
    {
      san: "c4",
      text: "O peão ataca `b5` e abre caminho para a dama, que vai entrar por `c4` ou por `f5`, com a outra torre chegando à coluna `e`. A partida durou dezenove lances e pouco mais de uma hora, e foi a primeira vez que um computador venceu um campeão mundial num match.",
      arrows: [{ from: "c4", to: "b5", tone: "hint" }],
      lines: [
        { title: "E se 19...bxc4?", from: "after", moves: ["bxc4", "Qxc4", "Nb4", "Re1", "Kd8", "Rxe7", "Kxe7", "Qxb4+"] },
        { title: "E se 19...bxc4 20.Qxc4 Kb7?", from: "after", moves: ["bxc4", "Qxc4", "Kb7", "Qa6#"] },
      ],
    },
  ],
};
