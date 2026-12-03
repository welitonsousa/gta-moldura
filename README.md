# Moldura GTA

Site para montar capas no estilo GTA (III, Vice City, San Andreas, IV, V e VI) com suas fotos.
É 100% estático (Next.js com `output: "export"`) e publicado no GitHub Pages. As fotos são
processadas no navegador e nunca enviadas para um servidor.

## Comandos

| Comando             | O que faz                       |
| ------------------- | ------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento     |
| `npm run build`     | Gera o site estático em `out/`  |
| `npm run preview`   | Serve a pasta `out/` localmente |
| `npm test`          | Testes unitários (Vitest)       |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | Verificação de tipos            |
| `npm run format`    | Formata o código com Prettier   |
| `npm run logo-art`  | Gera a arte do logo das capas   |

## Estrutura

```
src/
  app/                      Rotas: home, /molduras/[slug], sitemap, robots
  config/site.ts            Nome, URL, aviso legal
  content/                  Textos do site (FAQ)
  components/               Componentes de interface e layout compartilhados
  lib/                      Fontes e SEO (JSON-LD, URLs absolutas)
  features/
    templates/              Molduras como dados
      data/                 Um arquivo por moldura
      registry.ts           Lista das molduras
      components/           Prévia em SVG e card da galeria
    editor/                 Editor (Konva + Zustand)
      store/                Estado, desfazer/refazer
      components/canvas/    Desenho da moldura
      components/panels/    Painéis: foto, textos, baixar
      hooks/ lib/           Carregamento de imagem, geometria, atalhos
    export/                 Gerar PNG/JPG e compartilhar
```

## Coleções de molduras

- **Capas clássicas** (`data/classic/`): seguem o layout das capas originais. As posições dos
  quadros e do logo foram medidas nas capas e convertidas para 1080×1350. O logo é desenhado com
  fontes gratuitas e formas (o "V" do GTA V e o "VI"); nenhuma arte oficial é distribuída.
- **Minimalistas** (`data/minimalist/`): releituras simples com as cores de cada jogo.

## Logo das capas clássicas (arte gerada)

O logo usa as fontes originais (**Pricedown** e **Beckett**), mas **as fontes nunca vão para o
site**. Elas ficam em `fonts-licenciadas/` (ignorada pelo git) e um script local desenha o logo
como imagens PNG fixas:

```bash
npm run logo-art   # requer o Google Chrome instalado
```

Isso gera `public/frames/classic/<moldura>/*.png` e o manifesto
`src/features/templates/data/classic/logo-art.json` (posição de cada peça). Os PNGs gerados ficam
no repositório, então o deploy não precisa das fontes.

- **Por que imagem e não webfont:** a licença Desktop da Pricedown permite letreiro fixo em
  imagens, mas não o uso como webfont. As licenças estão em `fonts-licenciadas/licencas/`.
- **Beckett (San Andreas):** é freeware para uso pessoal, e o autor pede doação para uso
  comercial. A licença não proíbe webfont, só alterar a fonte ou distribuí-la sem parte dos
  caracteres. Por isso ela é servida inteira, sem subset, por `next/font/local`
  (`src/lib/fonts-files/beckett.ttf`, com a licença ao lado), e o texto editado usa a fonte real.
- **Onde ajustar:** posições e estilos em `scripts/logo-art/spec.mjs`, medidos nas capas.
- **Texto editado:** quando o usuário muda uma linha do logo, ela passa a ser desenhada com uma
  fonte gratuita parecida (Passion One), na mesma posição. O "San Andreas" editado usa a própria
  Beckett.
- **Lista de textos:** no editor, os textos da moldura são só a lista inicial
  (`src/features/editor/lib/text-items.ts`). O usuário pode adicionar e remover textos, trocar
  a fonte (lista única `fontOptions`, com nomes como "Grand Theft Auto" e "San Andreas"), curvar
  (de -100, arco para baixo, a 100, arco para cima), mudar a cor e a espessura do contorno, mudar a ordem e mover cada um (arrastando ou pelos
  controles). A arte original continua aparecendo enquanto o texto mantém conteúdo, cor e fonte
  da capa, mesmo depois de movido.
- **Desenhos que não são fonte:** o emblema do V (GTA V), o "III", o "IV" e o "VI" são formas
  desenhadas pelo script ou pelo editor.

Estrutura da pasta privada:

```
fonts-licenciadas/
  pricedown.otf     # "grand theft auto"
  beckett.ttf       # "San Andreas"
  licencas/         # termos de uso
  originais/        # zips baixados
```

## Filtros de cor

Cada quadro pode ter um filtro (`filter` em `SlotDef`). O GTA III usa um filtro de 3 tons por
quadro, com as cores da capa original. O usuário pode desligar os filtros para todas as fotos ou
só para uma.

## Estilo desenho

Cada foto pode virar ilustração, no estilo das artes do San Andreas (`SlotImage.cartoon`).
O efeito fica em `src/features/editor/lib/cartoon.ts` e roda num Web Worker
(`cartoon.worker.ts`), sem travar a tela e sem enviar nada para servidor:

1. **Cor automática:** estica cada canal, o que corrige fotos lavadas ou azuladas.
2. **Tinta lisa:** duas passadas de filtro guiado alisam pele, céu e roupa, mantendo as bordas.
3. **Cores de ilustração:** mais contraste e saturação, tom quente, sombras marrons e luz em
   faixas (cel shading).
4. **Traço de tinta:** a diferença entre duas gaussianas vira linha escura nas bordas.

A foto é reduzida para no máximo 1200px antes do efeito (cerca de 0,2 s por foto). Antes de
exportar, o editor espera terminar as fotos que ainda estão sendo desenhadas.

## Como adicionar uma moldura

1. Crie um arquivo em `src/features/templates/data/<coleção>/` exportando um `FrameTemplate`.
   Use `panels()` (lista de retângulos) ou `gridSlots()` (grade) para os espaços de foto.
2. Adicione-a em `src/features/templates/registry.ts`.
3. Rode `npm test`. Os testes validam se os espaços e textos estão dentro do canvas,
   se os ids são únicos e se o SEO está preenchido.

A página, a prévia da galeria, o sitemap e os links do rodapé são gerados automaticamente.

Para usar uma arte desenhada em vez de cores, coloque o arquivo em
`public/frames/<slug>/` e preencha `backgroundImage` e/ou `overlayImage`.

## Deploy no GitHub Pages

1. Suba o repositório no GitHub (branch `main`).
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**.
3. Cada push na `main` roda lint, tipos, testes e build, e publica.

O workflow descobre sozinho o `basePath`:

- repositório `usuario.github.io` → site na raiz;
- outro nome → `usuario.github.io/nome-do-repo`;
- domínio próprio → crie a variável `SITE_URL` em **Settings → Variables**
  (ex.: `https://molduragta.com.br`) e configure o domínio em **Settings → Pages**.

Depois do primeiro deploy, cadastre o site no
[Google Search Console](https://search.google.com/search-console) e envie o `sitemap.xml`.

## Aviso

Projeto de fã, sem afiliação com a Rockstar Games ou a Take-Two Interactive. As molduras são
apenas inspiradas no estilo das capas. Não inclua logos oficiais nem fontes sem licença.
