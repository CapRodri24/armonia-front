// Imagen por defecto cuando un contenido no tiene foto: el logo de Armonía sobre un fondo suave.
export function SinFoto({ alt = "", className = "" }: { alt?: string; className?: string }) {
  return <div role="img" aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`${className} grid place-items-center bg-linear-to-br from-[#eaf4fc] to-[#d6e9f7]`}>
    <img src="/images/logo.png" alt="" draggable={false} className="h-auto w-[38%] max-w-[180px] rounded-none object-contain opacity-90" />
  </div>;
}

/** Texto para cuando todavía no hay información. */
export const proximamente = (es: boolean) => (es ? "Próximamente" : "Coming soon");
