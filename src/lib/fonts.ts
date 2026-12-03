import {
  Alfa_Slab_One,
  Anton,
  Bebas_Neue,
  Geist,
  Mr_Dafoe,
  Oswald,
  Pacifico,
  Passion_One,
} from "next/font/google";
import localFont from "next/font/local";
import type { FontKey } from "@/features/templates/types";

// Fontes abertas (Google Fonts), mais a Beckett (freeware, ver abaixo).
export const uiFont = Geist({ subsets: ["latin"], variable: "--font-ui" });
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-pacifico" });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas" });
const passionOne = Passion_One({ weight: "700", subsets: ["latin"], variable: "--font-passion" });
const mrDafoe = Mr_Dafoe({ weight: "400", subsets: ["latin"], variable: "--font-script" });
/**
 * Beckett, a fonte do "San Andreas" (Aaron Beck). É freeware para uso pessoal; para uso
 * comercial o autor pede uma doação. A licença (fonts-files/beckett-LICENCA.txt) proíbe
 * alterar a fonte ou distribuí-la sem parte dos caracteres: por isso o arquivo vai inteiro,
 * sem subset (o next/font/local não corta a fonte).
 */
const beckett = localFont({
  src: "./fonts-files/beckett.ttf",
  variable: "--font-blackletter",
  display: "swap",
});
const alfaSlab = Alfa_Slab_One({ weight: "400", subsets: ["latin"], variable: "--font-slab" });

/**
 * O "grand theft auto" original (Pricedown) não é carregado como webfont: a licença não
 * permite. Ele vira imagem fixa via `npm run logo-art`, e a Passion One aparece quando o
 * usuário edita o texto do logo.
 *
 * Famílias reais geradas pelo next/font, usadas pelo SVG e pelo canvas.
 */
export const frameFonts: Record<FontKey, string> = {
  anton: anton.style.fontFamily,
  oswald: oswald.style.fontFamily,
  pacifico: pacifico.style.fontFamily,
  bebas: bebas.style.fontFamily,
  logo: passionOne.style.fontFamily,
  script: mrDafoe.style.fontFamily,
  blackletter: beckett.style.fontFamily,
  slab: alfaSlab.style.fontFamily,
};

/** Classes que registram as fontes na página (aplicadas no <html>). */
export const fontVariables = [
  uiFont,
  anton,
  oswald,
  pacifico,
  bebas,
  passionOne,
  mrDafoe,
  beckett,
  alfaSlab,
]
  .map((f) => f.variable)
  .join(" ");

/**
 * Fontes que o usuário pode escolher, iguais em todas as capas. Os nomes dizem com o que
 * cada uma se parece, para ser fácil de achar. As fontes originais dos logos não podem
 * ser usadas como webfont (licença): estas são as gratuitas mais parecidas.
 */
export const fontOptions: Array<{ key: FontKey; label: string }> = [
  { key: "logo", label: "Grand Theft Auto" },
  { key: "script", label: "Vice City" },
  { key: "blackletter", label: "San Andreas" },
  { key: "slab", label: "GTA IV" },
  { key: "anton", label: "Manchete" },
  { key: "bebas", label: "Pôster" },
  { key: "oswald", label: "Moderna" },
  { key: "pacifico", label: "Divertida" },
];
