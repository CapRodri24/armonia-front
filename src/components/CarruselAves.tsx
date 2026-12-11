// Carrusel de fotografías de especies de aves para el bloque «Sobre Armonía» del inicio.
// Fotos tomadas del Informe de 30 años (public/images/aves); se pueden reemplazar por otras.
import { useEffect, useState } from "react";

const AVES = [
  { archivo: "paraba-barba-azul", es: "Paraba Barba Azul", en: "Blue-throated Macaw", cientifico: "Ara glaucogularis" },
  { archivo: "paraba-frente-roja", es: "Paraba Frente Roja", en: "Red-fronted Macaw", cientifico: "Ara rubrogenys" },
  { archivo: "palkachupa", es: "Palkachupa", en: "Palkachupa", cientifico: "Phibalura boliviana" },
  { archivo: "tangara-inti", es: "Tángara Inti", en: "Inti Tanager", cientifico: "Heliothraupis oneilli" },
  { archivo: "monterita-cochabambina", es: "Monterita Cochabambina", en: "Cochabamba Mountain Finch", cientifico: "Compsospiza garleppi" },
  { archivo: "tororoi-enmascarado", es: "Tororoi Enmascarado", en: "Masked Antpitta", cientifico: "Hylopezus auricularis" },
  { archivo: "pava-mamaco", es: "Pava Mamaco", en: "Wattled Curassow", cientifico: "Crax globulosa" },
  { archivo: "chorlito-cordillerano", es: "Chorlito Cordillerano", en: "Diademed Sandpiper-Plover", cientifico: "Phegornis mitchellii" },
  { archivo: "zambullidor-titicaca", es: "Zambullidor del Titicaca", en: "Titicaca Grebe", cientifico: "Rollandia microptera" },
];
const DURACION = 4500;

export function CarruselAves({ es }: { es: boolean }) {
  const [actual, setActual] = useState(0);
  const [pausa, setPausa] = useState(false);
  useEffect(() => {
    if (pausa || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActual((i) => (i + 1) % AVES.length), DURACION);
    return () => window.clearInterval(id);
  }, [pausa]);
  const ave = AVES[actual]!;
  return (
    <div className="absolute inset-0" onMouseEnter={() => setPausa(true)} onMouseLeave={() => setPausa(false)}
      role="region" aria-roledescription={es ? "carrusel" : "carousel"} aria-label={es ? "Especies de aves" : "Bird species"}>
      {AVES.map((a, i) => (
        <img key={a.archivo} src={`/images/aves/${a.archivo}.webp`} alt={i === actual ? `${es ? a.es : a.en} (${a.cientifico})` : ""} aria-hidden={i !== actual}
          loading={i === 0 ? "eager" : "lazy"} decoding="async"
          className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 motion-reduce:transition-none ${i === actual ? "opacity-100" : "opacity-0"}`} />
      ))}
      <p className="absolute right-4 top-4 z-10 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm" aria-live="polite">
        {es ? ave.es : ave.en} · <i className="font-normal">{ave.cientifico}</i>
      </p>
      <div className="absolute right-4 bottom-4 z-10 flex gap-1.5">
        {AVES.map((a, i) => (
          <button key={a.archivo} type="button" onClick={() => setActual(i)} aria-label={es ? a.es : a.en} aria-current={i === actual}
            className={`h-1.5 rounded-full transition-all ${i === actual ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"}`} />
        ))}
      </div>
    </div>
  );
}
