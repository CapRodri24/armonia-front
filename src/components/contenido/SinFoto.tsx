import { useState } from "react";

// Imagen por defecto cuando un contenido no tiene foto: el logo de Armonía sobre un fondo suave.
export function SinFoto({ alt = "", className = "" }: { alt?: string; className?: string }) {
  return <div role="img" aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`${className} grid place-items-center bg-linear-to-br from-[#eaf4fc] to-[#d6e9f7]`}>
    <img src="/images/logo.png" alt="" draggable={false} className="h-auto w-[38%] max-w-[180px] rounded-none object-contain opacity-90" />
  </div>;
}

/** Fondo de la portada: la foto subida o, si no hay, la imagen por defecto del sitio (el logo, a la derecha del título). */
export function FondoPortada({ src }: { src: string | null | undefined }) {
  const [fallo, setFallo] = useState("");
  return src && src !== fallo
    ? <><img src={src} alt="" className="absolute inset-0 -z-20 size-full object-cover" onError={() => setFallo(src)} />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/55 to-black/20" /></>
    : <><SinFoto className="absolute inset-0 -z-20 size-full pl-[55%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-brand-deep from-45% to-transparent to-75%" /></>;
}

/** Texto para cuando todavía no hay información. */
export const proximamente = (es: boolean) => (es ? "Próximamente" : "Coming soon");
