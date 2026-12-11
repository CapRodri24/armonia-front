// Multimedia: los videos del canal institucional de YouTube, debajo de las noticias del inicio.
// El reproductor se carga solo cuando la persona lo pide (no descarga YouTube al abrir la página).
import { useState } from "react";
import { PlayCircle, ArrowUpRight } from "lucide-react";
import { IconoRed } from "./contenido/RedSocial";
import { REDES_SOCIALES, YOUTUBE_SUBIDOS } from "@/config/redesSociales";

export function MultimediaYoutube({ es }: { es: boolean }) {
  const [activo, setActivo] = useState(false);
  return (
    <section id="multimedia" aria-labelledby="multimedia-titulo" className="section bg-secondary/40">
      <div className="container-site">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.18em] text-primary">Multimedia</p>
            <h2 id="multimedia-titulo" className="mt-2 font-display text-3xl font-bold text-brand-deep sm:text-4xl">{es ? "Nuestros videos" : "Our videos"}</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">{es ? "Historias, campañas y trabajo de campo desde nuestro canal de YouTube." : "Stories, campaigns and fieldwork from our YouTube channel."}</p>
          </div>
          <a href={REDES_SOCIALES.youtube.url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#D90000] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">
            <IconoRed red="youtube" className="size-5" />{es ? "Ir al canal" : "Visit the channel"}<ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <div className="mx-auto mt-8 aspect-video w-full max-w-5xl overflow-hidden rounded-3xl bg-brand-deep shadow-card">
          {activo
            ? <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/videoseries?list=${YOUTUBE_SUBIDOS}&autoplay=1`}
                title={es ? "Videos de Asociación Armonía en YouTube" : "Asociación Armonía videos on YouTube"} loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            : <button type="button" onClick={() => setActivo(true)}
                className="group relative grid size-full place-items-center bg-[url('/images/home/1.webp')] bg-cover bg-center text-white">
                <span className="absolute inset-0 bg-black/45 transition-colors group-hover:bg-black/35" />
                <span className="relative flex flex-col items-center gap-3">
                  <PlayCircle className="size-20 drop-shadow-lg transition-transform group-hover:scale-110" aria-hidden="true" />
                  <span className="text-lg font-semibold">{es ? "Ver los videos del canal" : "Watch the channel's videos"}</span>
                </span>
              </button>}
        </div>
      </div>
    </section>
  );
}
