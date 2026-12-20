import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Feather, Bird, Mountain, Trees, Globe, Leaf, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { SectionShortcut } from "@/components/SectionView";
import { Noticias } from "./noticias";
import { ProximosTreinta } from "@/components/ProximosTreinta";
import { imagenPaisajeUrl, listarPaisajesPublicos, type PaisajePublicoResumen } from "@/api/paisajesPublicosApi";
import { trazoLinea } from "@/config/lineasGraficas";
import { colorSobreFoto } from "@/components/contenido/LineaPaisaje";
import { obtenerIndicadores, type IndicadoresGestion } from "@/api/indicadoresApi";
import { CarruselAves } from "@/components/CarruselAves";
import { MultimediaYoutube } from "@/components/MultimediaYoutube";

const SLIDE_DURATION = 7500;
const SLIDE_TRANSITION = 1200;
/** Copia de los paisajes del inicio en el navegador: en las siguientes visitas el carrusel sale completo de entrada. */
const COPIA_HOME = "armonia-home-paisajes";
const delHome = (data: PaisajePublicoResumen[]) => data.filter((p) => p.mostrar_home).sort((a, b) => (a.orden_home ?? 1) - (b.orden_home ?? 1) || Number(a.id_paisaje) - Number(b.id_paisaje));
function leerCopia(): PaisajePublicoResumen[] {
  try { const d: unknown = JSON.parse(localStorage.getItem(COPIA_HOME) || "[]"); return Array.isArray(d) ? d as PaisajePublicoResumen[] : []; } catch { return []; }
}
const textoSimple = (html: string | null | undefined) => new DOMParser().parseFromString(html || "", "text/html").body.textContent?.trim() || "";
const ICONOS: Record<string, typeof Trees> = { beni: Feather, andes: Mountain, seco: Bird, nacional: Globe };
type Diapositiva = { id: string; linea: string; color: string; image: string | null; kicker: string; title: string; description: string; subtitle: string; to: string };
let hasShownPreloader = false;

function Preloader({ exiting }: { exiting: boolean }) {
  const { lang } = useI18n();
  const [started, setStarted] = useState(false);
  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setStarted(true));
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, []);
  return (
    <div role="status" aria-label={lang === "es" ? "Cargando Asociación Armonía" : "Loading Asociación Armonía"}
      className={`fixed inset-0 z-[99999] grid place-items-center bg-brand-deep transition-transform duration-1000 ease-[cubic-bezier(.77,0,.18,1)] motion-reduce:transition-none ${exiting ? "-translate-y-full pointer-events-none" : "translate-y-0"}`}>
      <div className={`text-center transition-opacity duration-400 motion-reduce:transition-none ${exiting ? "opacity-0" : "opacity-100"}`}>
        <img src="/images/logo-blanco.png" alt="Asociación Armonía" className="mx-auto h-auto w-[220px] max-w-[65vw] object-contain animate-pulse motion-reduce:animate-none" />
        <div className="mx-auto mt-[30px] h-0.5 w-[200px] overflow-hidden bg-white/15">
          <span className={`block size-full origin-left bg-brand-light transition-transform duration-[1300ms] ease-[cubic-bezier(.77,0,.18,1)] motion-reduce:transition-none ${started ? "scale-x-100" : "scale-x-0"}`} />
        </div>
      </div>
    </div>
  );
}

function Hero({ ready }: { ready: boolean }) {
  const { t, lang } = useI18n();
  const es = lang === "es";
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const activeRef = useRef(0);
  const pausedRef = useRef(false);
  const focusPausedRef = useRef(false);
  const elapsedRef = useRef(0);
  const transitioningRef = useRef(false);
  const touchStartRef = useRef<number | null>(null);
  const progressRefs = useRef<(SVGPathElement | null)[]>([]);
  const transitionTimerRef = useRef<number | null>(null);
  const [paisajes, setPaisajes] = useState<PaisajePublicoResumen[]>(leerCopia);
  const [primeraLista, setPrimeraLista] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    listarPaisajesPublicos(controller.signal).then((data) => {
      const elegidos = delHome(data);
      setPaisajes(elegidos);
      try { localStorage.setItem(COPIA_HOME, JSON.stringify(elegidos)); } catch { /* sin almacenamiento */ }
    }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  // Los paisajes con «Mostrar en el Home» en la administración.
  const deAdministracion = paisajes.map((p): Diapositiva => ({
    id: p.id_paisaje, linea: p.linea_grafica || "", color: p.color,
    image: imagenPaisajeUrl(p.id_portada),
    kicker: p.linea_grafica === "nacional" ? (es ? "Alcance nacional" : "Nationwide reach") : (es ? "Paisajes de Bolivia" : "Landscapes of Bolivia"),
    title: es ? p.titulo_es : p.titulo_en,
    description: (es ? p.home_texto_es : p.home_texto_en) || textoSimple(es ? p.descripcion_es : p.descripcion_en),
    subtitle: (es ? p.home_subtitulo_es : p.home_subtitulo_en) || "",
    to: `/paisajes?paisaje=${encodeURIComponent(p.id_paisaje)}`,
  }));
  // Respaldo mientras responde el servidor (primera visita) o si no responde: solo textos, las fotos salen siempre de la administración.
  const respaldo = ([
    ["beni", "#F0BC08", "Sabanas y humedales", "Savannas and wetlands"], ["yungas", "#60A026", "Bosques nublados", "Cloud forests"],
    ["andes", "#0A7BC8", "Montañas y fuentes de agua", "Mountains and water sources"], ["seco", "#CC6230", "Valles secos y cañones", "Dry valleys and canyons"],
    ["amazonia", "#7C8C18", "Bosques tropicales y ríos", "Tropical forests and rivers"],
  ] as const).map(([linea, color, subEs, subEn]): Diapositiva => ({
    id: linea, linea, color, image: null, kicker: es ? "Paisajes de Bolivia" : "Landscapes of Bolivia",
    title: t<string>(`landscapes.items.${linea}.name`), description: t<string>(`landscapes.items.${linea}.text`), subtitle: es ? subEs : subEn, to: "/paisajes",
  }));
  const slides = deAdministracion.length ? deAdministracion : respaldo;
  const totalRef = useRef(slides.length);
  totalRef.current = slides.length;
  // Si cambia la lista y la diapositiva actual ya no existe, se vuelve a la primera.
  useEffect(() => { if (activeRef.current >= slides.length) { activeRef.current = 0; setActive(0); setLeaving(null); } }, [slides.length]);

  const resetProgress = useCallback(() => {
    elapsedRef.current = 0;
    progressRefs.current.forEach((bar) => { if (bar) bar.style.strokeDashoffset = "1"; });
  }, []);

  const goTo = useCallback((index: number) => {
    const next = (index + totalRef.current) % totalRef.current;
    if (next === activeRef.current || transitioningRef.current) return;
    transitioningRef.current = true;
    setLeaving(activeRef.current);
    setActive(next);
    activeRef.current = next;
    resetProgress();
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    transitionTimerRef.current = window.setTimeout(() => {
      setLeaving(null);
      transitioningRef.current = false;
      transitionTimerRef.current = null;
    }, reducedMotion ? 0 : SLIDE_TRANSITION);
  }, [resetProgress]);

  useEffect(() => {
    if (!ready) return;
    let frameId = 0;
    let lastTime = performance.now();
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tick = (time: number) => {
      const delta = Math.min(time - lastTime, 100);
      lastTime = time;
      if (!pausedRef.current && !focusPausedRef.current && !document.hidden && !motionPreference.matches) {
        elapsedRef.current += delta;
        const progress = Math.min(elapsedRef.current / SLIDE_DURATION, 1);
        const currentBar = progressRefs.current[activeRef.current];
        if (currentBar) currentBar.style.strokeDashoffset = String(1 - progress);
        if (progress >= 1) goTo(activeRef.current + 1);
      }
      frameId = window.requestAnimationFrame(tick);
    };
    const handleVisibility = () => { lastTime = performance.now(); };
    document.addEventListener("visibilitychange", handleVisibility);
    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
      transitioningRef.current = false;
    };
  }, [ready, goTo]);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!ready) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(activeRef.current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(activeRef.current - 1); }
  };

  return (
    <section id="inicio" aria-roledescription={es ? "Carrusel" : "Carousel"}
      aria-label={es ? "Presentación de Asociación Armonía" : "Introduction to Asociación Armonía"}
      className="relative isolate overflow-hidden bg-brand-deep text-primary-foreground h-svh min-h-[680px] max-[900px]:min-h-[650px] max-sm:min-h-[640px]"
      onFocusCapture={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) focusPausedRef.current = true; }}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusPausedRef.current = false; }}
      onKeyDown={handleKeyDown}
      onTouchStart={(e) => { touchStartRef.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        if (touchStartRef.current === null) return;
        const distance = (e.changedTouches[0]?.clientX ?? touchStartRef.current) - touchStartRef.current;
        if (ready && Math.abs(distance) > 50) goTo(activeRef.current + (distance < 0 ? 1 : -1));
        touchStartRef.current = null;
      }}
      onTouchCancel={() => { touchStartRef.current = null; }}>
      {slides.map((slide, index) => {
        const Icon = ICONOS[slide.linea] ?? Trees;
        const isActive = ready && index === active;
        const isLeaving = index === leaving;
        const fadeClass = `transition-[opacity,translate] duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${isActive ? "translate-y-0 opacity-100" : "translate-y-[26px] opacity-0"}`;
        return (
          <article key={slide.id} id={`hero-slide-${index}`} aria-hidden={!isActive}
            aria-roledescription={es ? "Diapositiva" : "Slide"} aria-label={`${index + 1} / ${slides.length}`}
            className={`absolute inset-0 overflow-hidden transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(.77,0,.18,1)] motion-reduce:transition-none ${isActive ? "visible z-20 [clip-path:inset(0)]" : isLeaving ? "visible z-10 pointer-events-none [clip-path:inset(0)]" : "invisible z-0 pointer-events-none [clip-path:inset(0_0_0_100%)]"}`}>
            {/* Las demás fotos se piden cuando la primera ya cargó, para que esta aparezca antes. */}
            {slide.image && (index === 0 || primeraLista) && <img src={slide.image} alt="" width={1920} height={1088} fetchPriority={index === 0 ? "high" : "auto"} loading="eager"
              onLoad={() => setPrimeraLista(true)} onError={() => setPrimeraLista(true)}
              className={`absolute -inset-[2%] h-[104%] w-[104%] max-w-none object-cover object-center transition-transform duration-[9000ms] ease-linear motion-reduce:transition-none ${isActive ? "scale-100" : "scale-[1.14]"}`} />}
            <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(5,15,25,.88)_0%,rgba(5,15,25,.60)_45%,rgba(5,15,25,.10)_100%)] max-sm:bg-[linear-gradient(90deg,rgba(5,15,25,.80),rgba(5,15,25,.36))]" />
            <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(0deg,rgba(5,15,25,.85)_0%,transparent_45%)] max-sm:bg-[linear-gradient(0deg,rgba(5,15,25,.85)_0%,transparent_55%)]" />
            {/* El header fijo se superpone a la imagen, no al contenido. */}
            <div className="container-site relative z-10 flex h-full flex-col justify-center pt-[110px] pb-[165px] max-xl:pt-[94px] max-[900px]:pb-[130px] max-md:pb-[235px] max-sm:pt-[84px] max-sm:pb-[230px]">
              <div className="max-w-5xl">
                <div className={`${fadeClass} ${isActive ? "delay-300" : "delay-0"} motion-reduce:delay-0`}>
                  {index === 0 ? (
                    <a href="#noticias" tabIndex={isActive ? 0 : -1} className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 py-1.5 pl-1.5 pr-4 text-sm backdrop-blur transition-colors hover:bg-white/20">
                      <span className="grid size-9 place-items-center rounded-full bg-white font-display text-sm font-bold text-primary">30</span>
                      {t("hero.badge")}
                    </a>
                  ) : (
                    <div className="inline-flex items-center gap-3 text-sm font-semibold text-brand-light sm:text-base"><Icon className="size-5" />{slide.kicker}</div>
                  )}
                </div>
                <h1 className="mt-6 max-w-5xl font-display font-medium text-[clamp(2.2rem,5.2vw,5.6rem)] leading-[1.05] tracking-tight text-white">
                  <span className="block overflow-hidden pb-[0.08em]">
                    <span className={`block transition-transform duration-1000 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none motion-reduce:delay-0 ${isActive ? "translate-y-0 delay-[400ms]" : "translate-y-[115%] delay-0"}`}>{slide.title}</span>
                  </span>
                </h1>
                <p className={`mt-6 line-clamp-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg ${fadeClass} ${isActive ? "delay-[750ms]" : "delay-0"} motion-reduce:delay-0`}>{slide.description}</p>
                <div className={`mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap ${fadeClass} ${isActive ? "delay-[950ms]" : "delay-0"} motion-reduce:delay-0`}>
                  <Button asChild size="lg" variant="hero">
                    <Link to={slide.to} tabIndex={isActive ? 0 : -1} aria-label={`${es ? "Conoce más" : "Learn more"}: ${slide.title}`}>{es ? "Conoce más" : "Learn more"}<ArrowRight className="size-5" /></Link>
                  </Button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      <div aria-hidden="true" className="absolute right-[80px] top-[45%] z-30 flex items-center gap-3 text-xs tracking-widest text-white/65 [writing-mode:vertical-rl] max-[900px]:hidden">
        {es ? "Desliza" : "Scroll"}
        <span className="h-[60px] w-px bg-linear-to-b from-white/80 to-transparent animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-30 pb-[30px] max-[900px]:pb-6 max-md:pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="container-site flex items-end gap-7">
          <div role="group" aria-label={es ? "Seleccionar diapositiva" : "Select slide"} className="flex min-w-0 flex-1 gap-[22px] max-[900px]:gap-3.5 max-sm:gap-1.5">
            {slides.map((slide, index) => {
              const trazo = trazoLinea(slide.linea, slide.title), tono = colorSobreFoto(slide.color);
              return (
              <button key={slide.id} type="button" disabled={!ready} aria-pressed={active === index} aria-controls={`hero-slide-${index}`} onClick={() => goTo(index)}
                className={`group relative min-w-0 flex-1 cursor-pointer text-left transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${active === index ? "text-white" : "text-white/55"}`}>
                {/* Geometría del paisaje: el trazo tenue es la guía y el trazo de color marca el avance. */}
                <svg aria-hidden="true" viewBox="0 0 120 24" fill="none" strokeLinecap="round" strokeLinejoin="round"
                  className="mx-auto mb-2 block h-auto w-full max-w-[150px] overflow-visible sm:mx-0 sm:mb-3">
                  <path d={trazo} stroke={tono} strokeWidth="3" strokeOpacity={active === index ? 0.5 : 0.45}
                    className="transition-[stroke-opacity] duration-300 group-hover:[stroke-opacity:.75]" />
                  <path ref={(element) => { progressRefs.current[index] = element; }} d={trazo} stroke={tono} strokeWidth="3.6"
                    pathLength={1} strokeDasharray="1 1" strokeOpacity={active === index ? 1 : 0} style={{ strokeDashoffset: 1, filter: `drop-shadow(0 0 4px ${tono})` }} />
                </svg>
                <span className="block font-display text-center text-[10px] font-medium leading-tight sm:text-left sm:text-lg">{slide.title}</span>
                <span className="mt-1 block text-xs opacity-80 sm:text-sm max-[900px]:hidden">{slide.subtitle}</span>
              </button>
              );
            })}
          </div>
          <div className="flex gap-2.5 max-[900px]:hidden">
            <button type="button" disabled={!ready} onClick={() => goTo(active - 1)} aria-label={es ? "Anterior" : "Previous"} className="grid size-[50px] place-items-center rounded-full border-[1.5px] border-white/35 bg-white/6 text-white backdrop-blur-sm transition-all duration-350 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-[1.08] hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light motion-reduce:transition-none"><ChevronLeft className="size-5" /></button>
            <button type="button" disabled={!ready} onClick={() => goTo(active + 1)} aria-label={es ? "Siguiente" : "Next"} className="grid size-[50px] place-items-center rounded-full border-[1.5px] border-white/35 bg-white/6 text-white backdrop-blur-sm transition-all duration-350 ease-[cubic-bezier(.16,1,.3,1)] hover:scale-[1.08] hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light motion-reduce:transition-none"><ChevronRight className="size-5" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ImpactNumber({ value, active, format }: { value: number; active: boolean; format?: Intl.NumberFormat }) {
  const [number, setNumber] = useState(value);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const tick = (time: number) => {
      const progress = Math.min((time - start) / 1300, 1);
      setNumber(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, value]);
  return <span aria-hidden="true">{format ? format.format(number) : number}</span>;
}

function IntroHome() {
  const { t, lang } = useI18n();
  const es = lang === "es";
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  // Indicadores acumulados de la gestión más reciente (se cargan desde la administración).
  const [indicadores, setIndicadores] = useState<IndicadoresGestion | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    obtenerIndicadores(controller.signal).then(setIndicadores).catch(() => undefined);
    return () => controller.abort();
  }, []);
  const figures = [
    { key: "especies_aves", icon: Bird, label: es ? "Especies de aves protegidas" : "Bird species protected", suffix: "" },
    { key: "plantines", icon: Leaf, label: es ? "Plantines plantados en todos los paisajes" : "Seedlings planted across all landscapes", suffix: "" },
    { key: "hectareas", icon: Trees, label: es ? "Hectáreas protegidas" : "Hectares protected", suffix: " ha" },
    { key: "comunidades", icon: Users, label: es ? "Comunidades involucradas" : "Communities involved", suffix: "" },
  ] as const;
  const formato = new Intl.NumberFormat(es ? "es-BO" : "en-US", { maximumFractionDigits: 0 });
  // Nuestras líneas de acción: las tres líneas estratégicas A · B · C.
  const whatWeDo = [
    { letter: "A", icon: Bird, color: "#1f6fbf", title: es ? "Especies" : "Species", text: es ? "Evitar extinciones" : "Prevent extinctions" },
    { letter: "B", icon: Trees, color: "#2c7a3c", title: es ? "Espacios" : "Spaces", text: es ? "Proteger paisajes vivos" : "Protect living landscapes" },
    { letter: "C", icon: Users, color: "#e0701e", title: es ? "Sociedad" : "Society", text: es ? "Multiplicar el impacto" : "Multiply the impact" },
  ];
  const reveal = visible ? "motion-safe:animate-[armonia-intro-reveal_850ms_cubic-bezier(.16,1,.3,1)_both]" : "";
  return (
    <section ref={sectionRef} id="quienes-somos-inicio" aria-labelledby="intro-home-title" className="relative isolate overflow-clip bg-background py-16 sm:py-24 lg:py-28">
      <style>{`@keyframes armonia-intro-reveal { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute -right-44 -top-44 size-[520px] rounded-full bg-primary/5" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -left-36 size-[380px] rounded-full border border-primary/10" />
      <div className="container-site relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className={`relative ${reveal}`}>
            <div className="group relative isolate aspect-[5/4] overflow-hidden rounded-[2rem] bg-brand-deep shadow-card sm:aspect-[6/5]">
              <CarruselAves es={es} />
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
                <div className="mb-3 h-0.5 w-12 bg-brand-light" />
                <p className="text-xs font-bold uppercase tracking-[.2em] text-white/85">{es ? "Bolivia · Desde 1996" : "Bolivia · Since 1996"}</p>
                <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{es ? "Por las aves. Por Bolivia." : "For birds. For Bolivia."}</p>
              </div>
            </div>
            <div aria-hidden="true" className="absolute -right-3 -top-3 -z-10 h-2/3 w-2/3 rounded-[2rem] border-2 border-primary/25 sm:-right-5 sm:-top-5" />
          </div>
          <div className={reveal} style={visible ? { animationDelay: "120ms" } : undefined}>
            <div className="flex items-center gap-3 text-primary"><span aria-hidden="true" className="h-px w-10 bg-primary"/><p className="text-sm font-bold uppercase tracking-[.18em]">{es ? "Sobre Armonía" : "About Armonía"}</p></div>
            <h2 id="intro-home-title" className="mt-4 font-display text-[clamp(1.5rem,2.2vw,2.1rem)] font-bold leading-tight text-brand-deep">{es ? "Conservamos las aves y sus hábitats en Bolivia." : "We conserve Bolivia’s birds and their habitats."}</h2>
            <div className="mt-5 space-y-5">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[.14em] text-brand-deep">{es ? "Quiénes somos" : "Who we are"}</h3>
                <p className="mt-1.5 text-base leading-relaxed text-muted-foreground">
                  {es
                    ? "Organización boliviana sin fines de lucro fundada en 1996. Trabajamos con comunidades locales, desde los Andes hasta la Amazonía, para proteger especies de aves priorizadas."
                    : "A Bolivian nonprofit founded in 1996. We work with local communities, from the Andes to the Amazon, to protect priority bird species."}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[.14em] text-brand-deep">{es ? "Nuestras líneas de acción" : "Our lines of action"}</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                  {whatWeDo.map(({ letter, icon: Icon, color, title, text }) => (
                    <li key={letter} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: color }}><Icon aria-hidden="true" className="size-5" /></span>
                      <span><b className="block text-sm uppercase tracking-wide text-brand-deep">{letter} · {title}</b><span className="text-sm leading-snug text-foreground/85">{text}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Link to="/nosotros" className="group mt-6 inline-flex min-h-12 items-center gap-4 rounded-full bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{es ? "Conoce Armonía" : "Discover Armonía"}<ArrowRight className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" /></Link>
          </div>
        </div>
        <div className={`relative mt-10 grid overflow-hidden rounded-[2rem] bg-brand-deep text-white shadow-card sm:mt-16 sm:grid-cols-2 lg:grid-cols-4 ${reveal}`} style={visible ? { animationDelay: "240ms" } : undefined}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-black/10"/>
          {figures.map((figure, index) => {
            const Icon = figure.icon;
            const valor = indicadores?.[figure.key] != null ? Number(indicadores[figure.key]) : null;
            return <div key={figure.key} className={`group relative flex items-center gap-5 px-6 py-7 sm:flex-col sm:gap-3 sm:px-4 sm:py-9 sm:text-center ${index > 0 ? "border-t border-white/20" : ""} ${index % 2 === 1 ? "sm:border-l" : ""} ${index === 1 ? "sm:border-t-0" : ""} ${index >= 2 ? "lg:border-t-0 lg:border-l" : ""}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-brand-light motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"><Icon aria-hidden="true" className="size-6" /></span>
              <div>
                {valor !== null && Number.isFinite(valor)
                  ? <p className="font-display text-4xl font-black leading-none tabular-nums text-white sm:text-5xl"><span className="sr-only">{formato.format(valor)}{figure.suffix}</span><span aria-hidden="true"><ImpactNumber value={valor} active={visible} format={formato} />{figure.suffix}</span></p>
                  : <p className="font-display text-2xl font-bold leading-none text-white/90 sm:text-3xl">{es ? "Próximamente" : "Coming soon"}</p>}
                <p className="mt-2 text-base font-medium text-white/95">{figure.label}</p>
              </div>
            </div>;
          })}
        </div>
        {indicadores && <p className="mt-3 text-center text-xs text-muted-foreground">{es ? `Datos acumulados con corte a diciembre de ${indicadores.gestion}.` : `Cumulative figures as of December ${indicadores.gestion}.`}</p>}
      </div>
    </section>
  );
}

export default function Home() {
  const { lang } = useI18n();
  const [showPreloader, setShowPreloader] = useState(() => !hasShownPreloader);
  const [exiting, setExiting] = useState(false);
  const [heroReady, setHeroReady] = useState(() => hasShownPreloader);
  useEffect(() => {
    if (!showPreloader) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let disposed = false;
    const timers: number[] = [];
    const schedule = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(() => { if (!disposed) callback(); }, delay));
    };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    schedule(() => setExiting(true), reducedMotion ? 100 : 1500);
    schedule(() => setHeroReady(true), reducedMotion ? 110 : 2050);
    schedule(() => {
      hasShownPreloader = true;
      setShowPreloader(false);
      document.body.style.overflow = previousOverflow;
    }, reducedMotion ? 150 : 2550);
    return () => {
      disposed = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      document.body.style.overflow = previousOverflow;
    };
  }, [showPreloader]);
  return (
    <main>
      {showPreloader && <Preloader exiting={exiting} />}
      <Hero ready={heroReady} />
      <IntroHome />
      <ProximosTreinta es={lang !== "en"} corta />
      <Noticias home />
      <SectionShortcut to="/noticias" />
      <MultimediaYoutube es={lang !== "en"} />
    </main>
  );
}
