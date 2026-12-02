import {
  Alfa_Slab_One,
  Anton,
  Bebas_Neue,
  Geist,
  Mr_Dafoe,
  Oswald,
  Pacifico,
  Passion_One,
  UnifrakturMaguntia,
} from "next/font/google";
import type { FontKey } from "@/features/templates/types";

// Fontes abertas (Google Fonts). Nenhuma fonte proprietária é distribuída com o site.
export const uiFont = Geist({ subsets: ["latin"], variable: "--font-ui" });
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });
const pacifico = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-pacifico" });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas" });
const passionOne = Passion_One({ weight: "700", subsets: ["latin"], variable: "--font-passion" });
const mrDafoe = Mr_Dafoe({ weight: "400", subsets: ["latin"], variable: "--font-script" });
const unifraktur = UnifrakturMaguntia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-blackletter",
});
const alfaSlab = Alfa_Slab_One({ weight: "400", subsets: ["latin"], variable: "--font-slab" });

/**
 * O logo original (Pricedown, Beckett) não é carregado como webfont: a licença não permite.
 * Ele vira imagem fixa via `npm run logo-art`. Estas fontes gratuitas só aparecem quando
 * o usuário edita o texto do logo.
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
  blackletter: unifraktur.style.fontFamily,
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
  unifraktur,
  alfaSlab,
]
  .map((f) => f.variable)
  .join(" ");
