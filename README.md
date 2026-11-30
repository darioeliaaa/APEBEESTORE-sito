# APEBEESTORE

Sito di APEBEESTORE. Per ora ci sono la home e le pagine di prova, con prodotti e prezzi non reali.

Next.js, React, TypeScript, Tailwind.

## Avvio

```bash
npm install
npm run dev
```

Apri http://localhost:3000

## Dati di prova

Prodotti, preordini e FAQ sono in `src/data/demo.ts`.

## Google Sheet
Il catalogo viene letto dal foglio CATALOGO del Google Sheet, solo in lettura, e si aggiorna ogni 5 minuti.
Le chiavi vanno in `.env.local` (vedi `.env.example`). Senza chiavi il sito usa i dati di prova (sul sito vero no: senza chiavi la build si ferma).

Se il foglio non si legge o sembra rotto (nessun prodotto, una colonna sparita, troppe righe sbagliate) il sito non si aggiorna e resta all'ultima versione buona.

Le righe sbagliate (codice doppio, stato non valido, prezzo mancante...) non vanno sul sito e si vedono nella pagina `/controllo`, protetta dalla parola d'ordine `CONTROLLO_PASSWORD`.

### Banner della home
Le foto del banner in home si prendono dalla scheda **BANNER** dello stesso Google Sheet (una riga = una foto):

| Immagine (URL) | Link | Attivo |
|---|---|---|
| link della foto, deve iniziare con `https://` | facoltativo: dove porta il clic, es. `/preordini` | facoltativo: senza spunta la foto non si vede |

Con una foto il banner sta fermo, con due o più scorrono da sole. Le foto ideali sono quadrate (1080×1080); le altre si vedono intere con i lati riempiti dalla stessa foto sfocata. Se la scheda non c'è o è vuota, in home resta il disegno con l'ape.

## Recensioni
Le recensioni della pagina Recensioni si prendono dalla scheda **RECENSIONI** dello stesso Google Sheet (una riga = una recensione). Le colonne si riconoscono dal nome, l'ordine non conta:

| Screenshot | Frase | Nome | Città | Prodotto | Data | Attivo |
|---|---|---|---|---|---|---|
| link della foto della chat (`https://`, anche Google Drive) | il messaggio del cliente, parola per parola | sul sito si vede solo nome e iniziale del cognome | facoltativa | facoltativo, il codice (es. `BX-46`): diventa il link al prodotto | facoltativa | facoltativo: senza spunta non si vede |

Le recensioni lasciate dal sito arrivano da sole in una riga nuova con Attivo spento. Se il cliente carica una foto, il sito la rimpicciolisce, lo script la salva su Google Drive nella cartella "Foto recensioni sito" e mette il link nella colonna Screenshot.

Serve almeno lo screenshot o la frase. Le recensioni vanno dalla più recente: per data se c'è, altrimenti le righe più in basso vengono prima. Se la scheda non c'è, la pagina mostra solo il link a Instagram. Gli errori (link sbagliati, date scritte male) si vedono nella pagina `/controllo`.

## Pagina prodotto
- Ogni prodotto ha la sua pagina: `/prodotto/bx-46` (si apre dalle card e dalla ricerca).
- Nella colonna Immagine si possono mettere più foto, separate da virgola o a capo: la prima è quella della card, le altre compaiono come miniature.
- Colonne facoltative **Descrizione** e **Descrizione EN**: se ci sono, il testo compare sotto il prezzo.

## Home
- **In evidenza**: colonna facoltativa **In evidenza** nel foglio CATALOGO, con la casella di spunta (vanno bene anche "si", "x" o un numero). I prodotti disponibili con la spunta vanno in home, nell'ordine del foglio (massimo 8, meglio 4 o 8 così le file sono piene). Se nessuno ha la spunta vanno i primi 4 disponibili.
  - La colonna va in **R** (dopo il cambio e il ricarico in P e Q), non in mezzo: lo script dei prezzi usa le colonne A–N e le celle Q2 e Q3 per posizione.
- **Data uscita**: colonna facoltativa **Data uscita** nel foglio CATALOGO (in S, dopo In evidenza), tipo 26/12/2026. Nel catalogo c'è "Ordina per → Data d'uscita: più recenti": prima i prodotti usciti da poco, in fondo quelli senza data. Per i preordini va bene anche la data nel nome; dopo l'uscita la data resta e serve per questo ordine.
- **Preordini aperti**: fino a 4 preordini, prima quelli con la spunta in "In evidenza". Se non ci sono preordini la fila non si vede.
- **Recensioni**: in fondo le ultime 3 recensioni approvate della scheda RECENSIONI, con il link alla pagina Recensioni. Se non ce ne sono la fila non si vede.

## Catalogo diviso per linea
- Ogni linea della colonna "Linea" del foglio (Beyblade X, Pokémon...) ha la sua pagina: `/catalogo/beyblade-x`, `/catalogo/pokemon`. `/catalogo` mostra le linee da scegliere.
- Nell'header "Catalogo" è un menu a tendina con le linee; sul telefono si apre dentro il menu.
- Una linea nuova nel foglio compare da sola, nel menu e nel catalogo. Maiuscole e accenti non contano: "pokemon" e "Pokémon" sono la stessa linea.

## Preordini
- Il giorno dopo la data di uscita il preordine diventa da solo "su ordinazione" sul sito, anche se nel foglio c'è ancora scritto Preordine. La pagina `/controllo` lo segnala, così nel foglio si può mettere Disponibile.

## Tasto della community
- In tutte le pagine, in basso a destra, c'è un tasto rotondo con l'icona di WhatsApp che porta al gruppo della community (link in `src/lib/whatsapp.ts`).

## Ordini
- Carrello → `/ordine` (dati del cliente) → **Conferma l'ordine**: il sito manda l'ordine allo script di Nicholas (`/api/ordine`), che lo salva nella scheda Ordini del foglio, manda le email e risponde con il numero ORD-….
- Poi il tasto **Invia su WhatsApp** apre la chat con Nicholas con il messaggio già scritto, per il pagamento.
- Variabili: `ORDINI_URL` (URL `/exec` dello script) e `ORDINI_SEGRETO` (uguale alla proprietà `SITO_SEGRETO` dello script). Se mancano o lo script non risponde, l'ordine va comunque su WhatsApp con un codice APE-….
- Il link "riepilogo" nelle email porta a `/riepilogo?order=…&t=…`, che legge l'ordine dallo script.
- Come pubblicare lo script: `../script-sito/COME-PUBBLICARE.md`.

## Protezioni contro lo spam
- Ordini e recensioni hanno un campo nascosto (i programmi lo riempiono, le persone no) e un limite per indirizzo: 5 ordini ogni 10 minuti, 3 recensioni l'ora. La stessa email può fare al massimo 5 ordini l'ora.
- Controllo anti-robot di Cloudflare (Turnstile): si accende mettendo su Vercel `NEXT_PUBLIC_TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY` (dashboard Cloudflare → Turnstile → aggiungi il sito, modalità "Managed"). Di solito il cliente non vede niente; se Cloudflare ha dei dubbi compare una casella. Senza le due chiavi è spento.
- La pagina `/controllo` si blocca per 15 minuti dopo 10 password sbagliate dallo stesso indirizzo.

## Dominio e Google
- Il sito è su **www.apebeestore.com** (domini comprati su Aruba, record DNS su Aruba: A `@` e CNAME `www` verso Vercel). `apebeestore.com` rimanda al www.
- Solo la versione di produzione si fa trovare da Google (`VERCEL_ENV=production`): robots.txt e sitemap.xml sono in `src/app/`, l'indirizzo principale è `SITO` in `src/pagine/meta.ts`. Le versioni di prova di Vercel e il sito in locale restano nascosti.
- La sitemap prende prodotti e linee dal foglio, quindi si aggiorna da sola.

## Lingue
Il sito è in italiano e in inglese. L'italiano sta agli indirizzi di sempre (`/catalogo`), l'inglese sotto `/en` con gli indirizzi in inglese (`/en/catalogue`). I nomi inglesi delle pagine sono in `src/i18n/indirizzi.ts`; i vecchi indirizzi (`/en/catalogo`) portano da soli a quelli nuovi.
- Tutti i testi sono in `src/i18n/testi.ts` (le FAQ in `src/i18n/faq.ts`, Chi siamo in `src/pagine/ChiSiamo.tsx`): per cambiare una frase si cambia lì, in tutte e due le lingue.
- Le pagine vere stanno in `src/pagine/`; `src/app/(it)` e `src/app/en` dicono solo quale lingua usare.
- I nomi dei prodotti arrivano dal foglio e restano uguali; le categorie (Beyblade, Arene, Accessori...) hanno la traduzione in `testi.ts`.
- Gli indirizzi che non esistono mostrano una pagina 404 unica, in italiano e in inglese (`src/app/global-not-found.tsx`).

## iCloud
La cartella è sul Desktop, che iCloud sincronizza: iCloud duplicava i file di lavoro di Next ("LOG 2") e `npm run dev` non partiva più.
In locale quei file vanno in `.next.nosync`, che iCloud non tocca (su Vercel resta `.next`).

