import type { Prodotto } from "@/data/demo";

// ricerca dei prodotti per nome, codice, linea e categoria (ricerca in alto e scelta del prodotto nelle recensioni)

// minuscole, senza accenti e senza trattini: "Pokémon BX-56" -> "pokemon bx 56"
export function pulito(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function trova(catalogo: Prodotto[], domanda: string) {
  const parole = pulito(domanda).split(" ").filter(Boolean);
  if (!parole.length) return [];
  const tutta = parole.join("");
  const risultati: { p: Prodotto; punti: number; i: number }[] = [];
  catalogo.forEach((p, i) => {
    // chi cerca "trottole" trova i Beyblade (la parola sul sito non c'è più)
    const testo = pulito(`${p.codice} ${p.nome} ${p.linea} ${p.categoria}${p.categoria === "Beyblade" ? " trottola trottole" : ""}`);
    const attaccato = testo.replace(/ /g, "");
    // ogni parola deve esserci; "bx56" trova anche "BX-56"
    if (!parole.every((w) => testo.includes(w) || attaccato.includes(w))) return;
    const codice = pulito(p.codice).replace(/ /g, "");
    let punti = codice === tutta ? 0 : codice.startsWith(tutta) ? 1 : pulito(p.nome).startsWith(parole[0]) ? 2 : 3;
    if (p.stato === "soldout") punti += 10;
    risultati.push({ p, punti, i });
  });
  return risultati.sort((a, b) => a.punti - b.punti || a.i - b.i);
}
