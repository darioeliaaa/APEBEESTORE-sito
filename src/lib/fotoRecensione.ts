// Foto della recensione: prima di mandarla la rimpicciolisco nel browser (lato lungo 1600 px, JPG),
// così una foto del telefono da 10 MB diventa qualche centinaio di KB e arriva in fretta.

export const FOTO_MAX_LATO = 1600;
// limite dei dati mandati al server (base64 della foto JPG): circa 1,5 MB di foto
export const FOTO_MAX_DATI = 2_000_000;
// sopra questa dimensione il file non lo apro nemmeno (il telefono potrebbe bloccarsi)
const FILE_MAX = 40 * 1024 * 1024;

export async function preparaFoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/") || file.size > FILE_MAX) throw new Error("formato");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const lato = Math.max(img.naturalWidth, img.naturalHeight);
    if (!lato) throw new Error("formato");
    const scala = Math.min(1, FOTO_MAX_LATO / lato);
    const w = Math.max(1, Math.round(img.naturalWidth * scala));
    const h = Math.max(1, Math.round(img.naturalHeight * scala));
    const tela = document.createElement("canvas");
    tela.width = w;
    tela.height = h;
    const ctx = tela.getContext("2d");
    if (!ctx) throw new Error("formato");
    // sfondo bianco: un PNG trasparente in JPG verrebbe nero
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    for (const qualita of [0.82, 0.7, 0.55]) {
      const dati = tela.toDataURL("image/jpeg", qualita);
      if (dati.startsWith("data:image/jpeg;base64,") && dati.length <= FOTO_MAX_DATI) return dati;
    }
    throw new Error("grande");
  } finally {
    URL.revokeObjectURL(url);
  }
}
