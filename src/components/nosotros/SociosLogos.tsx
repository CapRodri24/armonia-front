// Socios y aliados: solo logotipos con enlace a la página oficial de cada organización.
// Si el panel de Nosotros tiene un logo cargado para la organización, se usa ese; si no, el de respaldo.
import { useState } from "react";
import { ArrowUpRight, Handshake } from "lucide-react";
import type { Profile } from "@/api/nosotrosApi";

const SOCIOS = [
  { nombre: "American Bird Conservancy", url: "https://abcbirds.org/", clave: /american bird/i, logo: "https://armoniabolivia.org/wp-content/uploads/2015/05/ABC_logo_jpeg_large_color.jpg" },
  { nombre: "BirdLife International", url: "https://www.birdlife.org/", clave: /birdlife/i, logo: "https://armoniabolivia.org/wp-content/uploads/2015/02/LOGO-BirdLife-colour-transparent-background-2000px-e1439475461401.png" },
  { nombre: "Confluence", url: "https://confluence.ngo/", clave: /confluence/i, logo: "" },
  { nombre: "World Land Trust", url: "https://www.worldlandtrust.org/", clave: /world land/i, logo: "https://armoniabolivia.org/wp-content/uploads/2015/02/WLT_Green-logo-1024x507-1.jpg" },
];

function Logo({ src, nombre }: { src: string; nombre: string }) {
  const [fallo, setFallo] = useState(false);
  if (!src || fallo) return <span className="flex flex-col items-center gap-2 text-primary"><Handshake className="size-10" aria-hidden="true" /><span className="text-sm font-semibold">{nombre}</span></span>;
  return <img src={src} alt={nombre} loading="lazy" onError={() => setFallo(true)} className="max-h-24 max-w-full object-contain transition-transform duration-300 motion-safe:group-hover:scale-105" />;
}

export function SociosLogos({ registros, es }: { registros: Profile[]; es: boolean }) {
  return (
    <ul aria-label={es ? "Socios" : "Partners"} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {SOCIOS.map((s) => {
        const propio = registros.find((p) => s.clave.test(p.name) && p.image)?.image;
        return (
          <li key={s.nombre}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.nombre} (${es ? "se abre en otra pestaña" : "opens in a new tab"})`}
              className="group relative flex h-36 items-center justify-center rounded-2xl border border-border bg-white p-5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-40">
              <ArrowUpRight className="absolute right-3 top-3 size-4 text-primary" aria-hidden="true" />
              <Logo src={propio || s.logo} nombre={s.nombre} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
