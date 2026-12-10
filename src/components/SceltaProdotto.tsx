"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { ChevronDown, X } from "lucide-react";
import type { Prodotto } from "@/data/demo";
import { useLingua } from "@/i18n/LinguaProvider";
import { trova } from "@/lib/cerca";
import { useCart } from "./CartProvider";

// "Cosa hai comprato" nel modulo delle recensioni: un menu a tendina con la ricerca.
// Si può scegliere solo un prodotto del catalogo (la lista è quella del foglio, già caricata per la ricerca in alto).
// Al modulo arriva il codice del prodotto, che sul sito diventa il link alla sua pagina.

// foto piccola: si scarica solo quando la riga si vede nel menu aperto, non tutte insieme
function Foto({ p, lista }: { p: Prodotto; lista?: RefObject<HTMLUListElement | null> }) {
  const box = useRef<HTMLSpanElement>(null);
  const [vista, setVista] = useState(!lista);
  const [rotta, setRotta] = useState(false);

  useEffect(() => {
    if (vista || !p.immagine || !box.current) return;
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVista(true), { root: lista?.current, rootMargin: "120px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [vista, p.immagine, lista]);

  const foto = p.immagine && !rotta;
  return (
    <span ref={box} className={`carrello-foto${foto ? "" : " carrello-foto--vuota"}`} aria-hidden="true">
      {foto
        ? vista && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.immagine} alt="" referrerPolicy="no-referrer" onError={() => setRotta(true)} />
          )
        : p.codice}
    </span>
  );
}

type Props = {
  codice: string; // prodotto scelto ("" = nessuno)
  testo: string; // quello che si sta scrivendo nella barra
  onCodice: (codice: string) => void;
  onTesto: (testo: string) => void;
  errore?: string;
};

export function SceltaProdotto({ codice, testo, onCodice, onTesto, errore }: Props) {
  const { catalogo } = useCart();
  const { t } = useLingua();
  const s = t.recensioni.scrivi;
  const id = useId();
  const [aperta, setAperta] = useState(false);
  const [attivo, setAttivo] = useState(0);
  const campo = useRef<HTMLInputElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  // un prodotto per codice (lo stesso codice può stare in più liste del foglio); i sold out in fondo
  const prodotti = useMemo(() => {
    const visti = new Set<string>();
    const unici = catalogo.filter((p) => !visti.has(p.codice) && visti.add(p.codice));
    return [...unici.filter((p) => p.stato !== "soldout"), ...unici.filter((p) => p.stato === "soldout")];
  }, [catalogo]);
  const risultati = useMemo(() => (testo.trim() ? trova(prodotti, testo).map((r) => r.p) : prodotti), [prodotti, testo]);
  const scelto = codice ? prodotti.find((p) => p.codice === codice) : undefined;

  // il prodotto scelto non c'è più nel catalogo (spento mentre il modulo era aperto): tolgo la scelta
  useEffect(() => {
    if (codice && !scelto) onCodice("");
  }, [codice, scelto, onCodice]);

  // la riga evidenziata con le frecce resta visibile mentre scorri
  useEffect(() => {
    if (aperta) lista.current?.querySelector(`[data-i="${attivo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [attivo, aperta]);

  function scegli(p: Prodotto) {
    onCodice(p.codice);
    onTesto("");
    setAperta(false);
  }

  function togli() {
    onCodice("");
    setTimeout(() => campo.current?.focus(), 0);
  }

  function tasti(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!aperta) return setAperta(true);
      const n = risultati.length;
      if (n) setAttivo((a) => (e.key === "ArrowDown" ? (a + 1) % n : (a - 1 + n) % n));
    } else if (e.key === "Enter") {
      // Invio sceglie la riga evidenziata, non manda il modulo
      if (aperta && risultati[attivo]) {
        e.preventDefault();
        scegli(risultati[attivo]);
      }
    } else if (e.key === "Escape" && aperta) {
      e.preventDefault();
      setAperta(false);
    }
  }

  if (scelto) {
    return (
      <div className="campo">
        <span>{s.prodotto}</span>
        <div className="scelta-prodotto-scelto">
          <Foto p={scelto} />
          <span className="scelta-prodotto-nome">
            <strong>{scelto.nome}</strong>
            <span className="label">{scelto.codice}</span>
          </span>
          <button type="button" className="icon-btn scelta-prodotto-togli" aria-label={s.prodottoTogli(scelto.nome)} onClick={togli}>
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`campo scelta-prodotto${errore ? " campo--errore" : ""}`}>
      <label className="campo-etichetta" htmlFor={`${id}-campo`}>
        {s.prodotto}
      </label>
      <div className="scelta-prodotto-barra">
        <input
          ref={campo}
          id={`${id}-campo`}
          name="prodotto"
          type="text"
          role="combobox"
          aria-expanded={aperta}
          aria-controls={`${id}-lista`}
          aria-autocomplete="list"
          aria-activedescendant={aperta && risultati[attivo] ? `${id}-${attivo}` : undefined}
          aria-invalid={!!errore}
          aria-describedby={errore ? `${id}-errore` : undefined}
          value={testo}
          placeholder={s.prodottoCampo}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={60}
          onChange={(e) => {
            onTesto(e.target.value);
            setAttivo(0);
            setAperta(true);
          }}
          onFocus={() => setAperta(true)}
          onClick={() => setAperta(true)}
          onBlur={() => setAperta(false)}
          onKeyDown={tasti}
        />
        <ChevronDown className="scelta-prodotto-freccia" size={20} strokeWidth={2} aria-hidden="true" />
        {aperta && (
          <ul ref={lista} id={`${id}-lista`} className="scelta-prodotto-lista" role="listbox" aria-label={s.prodotto}>
            {risultati.length === 0 ? (
              <li className="scelta-prodotto-vuota">{s.prodottoNessuno}</li>
            ) : (
              risultati.map((p, i) => (
                <li
                  key={p.codice}
                  id={`${id}-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === attivo}
                  className={i === attivo ? "attivo" : undefined}
                  // mousedown: altrimenti il campo perde il fuoco e il menu si chiude prima del clic
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => i !== attivo && setAttivo(i)}
                  onClick={() => scegli(p)}
                >
                  <Foto p={p} lista={lista} />
                  <span className="scelta-prodotto-nome">
                    <strong>{p.nome}</strong>
                    <span className="label">{p.codice}</span>
                  </span>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
      {errore && <em id={`${id}-errore`}>{errore}</em>}
    </div>
  );
}
