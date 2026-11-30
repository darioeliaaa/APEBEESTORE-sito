// Gli indirizzi delle pagine nelle due lingue.
// L'italiano sta agli indirizzi di sempre (/catalogo), l'inglese sotto /en con i nomi in inglese (/en/catalogue).
// Nel codice si scrive sempre l'indirizzo italiano: percorso("en", "/catalogo") -> "/en/catalogue".

import type { Lingua } from "./testi";

// la prima parte dell'indirizzo: italiano -> inglese (faq e privacy restano uguali)
export const pagineInglesi: Record<string, string> = {
  catalogo: "catalogue",
  preordini: "pre-orders",
  riscatti: "rewards",
  recensioni: "reviews",
  "chi-siamo": "about",
  "condizioni-di-vendita": "terms-of-sale",
  prodotto: "product",
  ordine: "order",
  riepilogo: "order-summary",
};
const pagineItaliane = Object.fromEntries(Object.entries(pagineInglesi).map(([it, en]) => [en, it]));

// cambia solo la prima parte: "/prodotto/bx-46?x#y" -> "/product/bx-46?x#y"
function traduci(p: string, nomi: Record<string, string>) {
  const fine = p.search(/[?#]/);
  const strada = fine < 0 ? p : p.slice(0, fine);
  const resto = fine < 0 ? "" : p.slice(fine);
  const parti = strada.split("/");
  parti[1] = nomi[parti[1]] ?? parti[1];
  return parti.join("/") + resto;
}

// "/catalogo" in italiano resta così, in inglese diventa "/en/catalogue"
export function percorso(lang: Lingua, p: string) {
  if (lang === "it") return p;
  // già inglese (es. un link scritto nel foglio come "/en/pre-orders"): resta com'è
  if (/^\/en(?=$|[/?#])/.test(p)) return p;
  if (p === "/" || /^\/[?#]/.test(p)) return "/en" + p.slice(1);
  return `/en${traduci(p, pagineInglesi)}`;
}

// la stessa pagina nell'altra lingua: "/en/catalogue" -> "/catalogo" e viceversa
export function inLingua(pathname: string, lang: Lingua) {
  // dalla pagina 404 si va alla home della lingua scelta
  if (pathname.endsWith("/_not-found")) return percorso(lang, "/");
  // nella home generata in anticipo Next dà "/index" al posto di "/": il tasto EN portava a "/en/index", che non esiste
  pathname = pathname.replace(/(^|^\/en)\/index$/, "$1") || "/";
  const base = pathname === "/en" ? "/" : pathname.startsWith("/en/") ? traduci(pathname.slice(3), pagineItaliane) : pathname;
  return percorso(lang, base);
}
