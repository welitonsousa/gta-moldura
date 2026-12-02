/**
 * Onde fica cada peça do logo nas capas clássicas, medido nas capas originais
 * (coordenadas do canvas da moldura: 1080 de largura).
 *
 * Para textos, `box` é a caixa da tinta das letras (sem o contorno):
 *   left/right = bordas horizontais, top = topo da letra mais alta,
 *   bottom = linha de base (onde as letras sem perna apoiam; o "g" e o "R" descem além dela).
 * No logo original a fonte está esticada na horizontal, e cada palavra num grau diferente.
 * `clipBelowBaselineFrom: i` corta o que desce abaixo da base a partir da letra i.
 * `kind: "image"` usa uma arte pronta de scripts/logo-art/assets (com remoção de fundo claro).
 * `kind: "shape"` desenha formas (polígonos com furos) para numerais que não são da fonte.
 *
 * Com `bottom` e sem `scaleX`, o gerador acha o tamanho pela altura (topo até a base) e o
 * esticamento pela largura. Com `scaleX`, acha o tamanho pela largura e alinha pela base
 * (ou pelo topo, se não houver `bottom`).
 */

const WHITE_ON_BLACK = { fill: "#ffffff", strokes: [{ color: "#000000", width: 15 }] };

const logoWords = (grand, theft, auto, style = WHITE_ON_BLACK) => [
  // O "g" e o "R" descem e se encaixam na linha de baixo (como no logo); a cauda do "d" não.
  {
    id: "grand",
    kind: "text",
    font: "pricedown",
    text: "grand",
    box: grand,
    clipBelowBaselineFrom: 4,
    ...style,
  },
  // O "h" da Pricedown tem uma cauda que desce; no logo ela não aparece.
  // O topo de "theft" se mistura com o "R" e o "g" de cima na capa, então ele é alinhado
  // pela base, sem esticar (scaleX 1), como "grand" e "auto" medidos na capa.
  {
    id: "theft",
    kind: "text",
    font: "pricedown",
    text: "theft",
    box: theft,
    scaleX: 1,
    clipBelowBaselineFrom: 0,
    ...style,
  },
  { id: "auto", kind: "text", font: "pricedown", text: "auto", box: auto, ...style },
];

export const covers = [
  {
    slug: "gta-3",
    items: [
      ...logoWords(
        { left: 267, right: 762, top: 220, bottom: 379 },
        { left: 360, right: 871, top: 425, bottom: 552 },
        { left: 217, right: 616, top: 569, bottom: 696 },
      ),
      {
        // O "III" da capa é desenho (bloco com entalhes), não a fonte.
        id: "subtitle",
        kind: "shape",
        paths: [
          {
            points: [
              655, 569, 832, 569, 832, 605, 815, 605, 815, 673, 832, 673, 832, 696, 655, 696, 655,
              673, 672, 673, 672, 605, 655, 605,
            ],
            holes: [
              [713, 605, 724, 605, 724, 673, 713, 673],
              [765, 605, 776, 605, 776, 673, 765, 673],
            ],
          },
        ],
        ...WHITE_ON_BLACK,
      },
    ],
  },
  {
    slug: "gta-vice-city",
    items: logoWords(
      { left: 255, right: 774, top: 225, bottom: 386 },
      { left: 330, right: 894, top: 428, bottom: 576 },
      { left: 315, right: 737, top: 589, bottom: 720 },
    ),
  },
  {
    slug: "gta-san-andreas",
    items: [
      ...logoWords(
        { left: 253, right: 739, top: 204, bottom: 358 },
        { left: 325, right: 818, top: 407, bottom: 532 },
        { left: 305, right: 697, top: 560, bottom: 683 },
      ),
      {
        // Na capa, "SanAndreas" segue um arco (mais alto no meio) e as letras são pretas
        // com contorno branco e borda preta.
        id: "subtitle",
        kind: "arc-text",
        font: "beckett",
        text: "SanAndreas",
        // Linha de base em curva (quadrática): início, ponto de controle, fim.
        baseline: [158, 860, 535, 768, 916, 880],
        capHeight: 172,
        fill: "#000000",
        strokes: [
          { color: "#000000", width: 15 },
          { color: "#ffffff", width: 8 },
        ],
      },
    ],
  },
  {
    slug: "gta-4",
    items: [
      ...logoWords(
        { left: 167, right: 736, top: 298, bottom: 476 },
        { left: 272, right: 861, top: 518, bottom: 681 },
        { left: 164, right: 620, top: 704, bottom: 852 },
      ),
      {
        // O "IV" da capa é desenho com serifas retas: preto, contorno branco e borda preta.
        id: "subtitle",
        kind: "shape",
        paths: [
          {
            points: [
              650, 702, 752, 702, 752, 745, 729, 745, 729, 862, 752, 862, 752, 922, 650, 922, 650,
              862, 672, 862, 672, 745, 650, 745,
            ],
          },
          {
            points: [
              765, 702, 872, 702, 872, 745, 845, 745, 866, 842, 893, 745, 893, 702, 976, 702, 976,
              745, 955, 745, 905, 922, 822, 922, 790, 745, 765, 745,
            ],
          },
        ],
        fill: "#000000",
        strokes: [
          { color: "#000000", width: 16 },
          { color: "#ffffff", width: 6 },
        ],
      },
    ],
  },
  {
    slug: "gta-5",
    items: [
      ...logoWords(
        { left: 213, right: 736, top: 291, bottom: 462 },
        { left: 306, right: 850, top: 498, bottom: 650 },
        { left: 209, right: 629, top: 667, bottom: 805 },
      ),
      {
        // Emblema do V com a faixa "FIVE" (arte em scripts/logo-art/assets/gta5-emblem.png),
        // encaixado na posição do V da capa.
        id: "emblem",
        kind: "image",
        asset: "gta5-emblem.png",
        removeBackground: true,
        box: { x: 589, y: 656, width: 342 },
      },
    ],
  },
  {
    slug: "gta-6",
    // Medido na arte da capa do PS5 (sem a faixa da loja), canvas 1080×1118.
    items: [
      {
        // "VI" (arte em scripts/logo-art/assets/gta6-vi.png), encaixado na posição da capa.
        // O recorte deixa de fora o "TM" do canto da imagem.
        id: "vi",
        kind: "image",
        asset: "gta6-vi.png",
        crop: { x0: 0, y0: 0, x1: 1792, y1: 1356 },
        box: { x: 178, y: 311, width: 640 },
      },
      ...logoWords(
        { left: 346, right: 696, top: 365, bottom: 475 },
        { left: 412, right: 772, top: 500, bottom: 592 },
        { left: 400, right: 682, top: 600, bottom: 690 },
        { fill: "#ffffff", strokes: [{ color: "#2b0b45", width: 10 }] },
      ),
    ],
  },
];
