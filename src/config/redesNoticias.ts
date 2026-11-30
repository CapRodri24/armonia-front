/** Redes que se pueden publicar en la categoría «Redes sociales» de Noticias. Debe coincidir con src/utils/redesSociales.js del servidor. */
export const CATEGORIA_REDES = "social";

export const REDES_NOTICIAS = {
  facebook: { nombre: "Facebook", color: "#1877F2", dominios: ["facebook.com", "fb.com", "fb.watch"], ejemplo: "https://www.facebook.com/armoniabolivia" },
  instagram: { nombre: "Instagram", color: "#C13584", dominios: ["instagram.com"], ejemplo: "https://www.instagram.com/armonia.bolivia" },
  tiktok: { nombre: "TikTok", color: "#000000", dominios: ["tiktok.com"], ejemplo: "https://www.tiktok.com/@usuario" },
  youtube: { nombre: "YouTube", color: "#D90000", dominios: ["youtube.com", "youtu.be"], ejemplo: "https://www.youtube.com/@canal" },
  x: { nombre: "X (Twitter)", color: "#000000", dominios: ["x.com", "twitter.com"], ejemplo: "https://x.com/ArmoniaBolivia" },
  linkedin: { nombre: "LinkedIn", color: "#0A66C2", dominios: ["linkedin.com", "lnkd.in"], ejemplo: "https://www.linkedin.com/company/nombre" },
  whatsapp: { nombre: "WhatsApp", color: "#128C4A", dominios: ["whatsapp.com", "wa.me"], ejemplo: "https://wa.me/591…" },
  flickr: { nombre: "Flickr", color: "#D6006C", dominios: ["flickr.com", "flic.kr"], ejemplo: "https://www.flickr.com/photos/usuario" },
} as const;

export type RedNoticia = keyof typeof REDES_NOTICIAS;

export const esRedNoticia = (valor: string | null | undefined): valor is RedNoticia =>
  Boolean(valor) && Object.prototype.hasOwnProperty.call(REDES_NOTICIAS, valor as string);

/** Comprueba que el enlace sea http(s) y pertenezca a la red elegida. */
export function enlaceDeRed(red: RedNoticia, valor: string): boolean {
  try {
    const url = new URL(valor.trim());
    const host = url.hostname.toLowerCase();
    return ["https:", "http:"].includes(url.protocol) && REDES_NOTICIAS[red].dominios.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}
