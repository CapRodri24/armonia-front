/** Enlaces oficiales de las redes sociales de Armonía. Cualquier vista que muestre redes debe usar esta lista. */
export const REDES_SOCIALES = {
  instagram: { nombre: "Instagram", url: "https://www.instagram.com/armonia.bolivia/?hl=es" },
  facebook: { nombre: "Facebook", url: "https://www.facebook.com/armoniabolivia" },
  x: { nombre: "X", url: "https://x.com/ArmoniaBolivia" },
  youtube: { nombre: "YouTube", url: "https://www.youtube.com/channel/UCIIFPr0yTWSeuJ3NPNz-8MQ" },
  linkedin: { nombre: "LinkedIn", url: "https://www.linkedin.com/company/98223795/" },
  tiktok: { nombre: "TikTok", url: "https://www.tiktok.com/@armoniabolivia" },
} as const;

export type RedSocial = keyof typeof REDES_SOCIALES;

/** Linktree oficial (@armoniabolivia), con todas las redes y enlaces. */
export const LINKTREE_ARMONIA = "https://linktr.ee/armoniabolivia";

/** Lista de reproducción con los videos subidos al canal de YouTube (UU + id del canal sin «UC»). */
export const YOUTUBE_SUBIDOS = "UUIIFPr0yTWSeuJ3NPNz-8MQ";

/** Número de WhatsApp institucional (formato internacional, sin «+»). */
export const WHATSAPP_ARMONIA = "59172149863";
