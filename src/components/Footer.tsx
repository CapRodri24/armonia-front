// Pie de página: Contáctanos, Sedes institucionales y Síguenos (como en el Informe de 30 años, pág. 35).
import { Globe, Mail, MapPin, Phone, Share2, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "./Logo";
import { IconoRed } from "./contenido/RedSocial";
import { LINKTREE_ARMONIA, REDES_SOCIALES } from "@/config/redesSociales";

const SEDES = [
  { ciudad: "Santa Cruz de la Sierra", direccion: "Av. Lomas de Arena 400, Barrio Palmira.", telefono: "72149863" },
  { ciudad: "Cochabamba", direccion: "Urb. Copesa, Calle Fausto Reynaga entre Pantaleón Dalence y 27 de Julio, S/N – Colcapirhua.", telefono: "72130361" },
  { ciudad: "Trinidad", direccion: "Urb. El Palmar, Av. Principal 10.", telefono: "72149863" },
];
const telefono = (n: string) => `+591 ${n.slice(0, 3)} ${n.slice(3)}`;

export function Footer() {
  const { t, lang } = useI18n();
  const es = lang === "es";
  const link = "text-sm text-primary-foreground/85 transition-colors hover:text-primary-foreground focus-visible:underline";
  const heading = "flex items-center gap-2.5 font-display text-lg font-bold text-primary-foreground";
  const icono = "grid size-9 shrink-0 place-items-center rounded-full bg-primary-foreground/12 text-primary-foreground";
  const redes = (["instagram", "facebook", "youtube", "linkedin"] as const).map((red) => ({ red, ...REDES_SOCIALES[red] }));
  const contactos = [
    { Icon: Globe, titulo: es ? "Sitio web" : "Website", texto: "www.armoniabolivia.org", href: "https://www.armoniabolivia.org" },
    { Icon: Mail, titulo: es ? "Correo general" : "General email", texto: "armonia@armonia-bo.org", href: "mailto:armonia@armonia-bo.org" },
    { Icon: Mail, titulo: es ? "Reservas" : "Reserves", texto: "reservations@armonia-bo.org", href: "mailto:reservations@armonia-bo.org" },
  ];
  return (
    <footer className="bg-brand-deep text-primary-foreground">
      <div className="container-site py-9 lg:py-11">
        <Logo light />
        <div className="mt-7 grid gap-8 md:grid-cols-2 lg:grid-cols-[1fr_1.25fr_1fr] lg:gap-10">
          <section aria-labelledby="pie-contacto">
            <h3 id="pie-contacto" className={heading}><span className={icono}><Mail className="size-4" aria-hidden="true" /></span>{es ? "Contáctanos" : "Contact us"}</h3>
            <ul className="mt-4 space-y-3">
              {contactos.map(({ Icon, titulo, texto, href }) => (
                <li key={texto} className="flex gap-3">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary-foreground/70" aria-hidden="true" />
                  <span className="min-w-0"><span className="block text-sm font-semibold">{titulo}</span>
                    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined} className={`${link} break-all`}>{texto}</a></span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="pie-sedes">
            <h3 id="pie-sedes" className={heading}><span className={icono}><MapPin className="size-4" aria-hidden="true" /></span>{es ? "Sedes institucionales" : "Our offices"}</h3>
            <ul className="mt-4 space-y-3">
              {SEDES.map((s) => (
                <li key={s.ciudad}>
                  <span className="block text-sm font-semibold">{s.ciudad}</span>
                  <span className="block text-sm leading-snug text-primary-foreground/85">{s.direccion}</span>
                  <a href={`tel:+591${s.telefono}`} className={`${link} inline-flex items-center gap-1.5`}><Phone className="size-3.5" aria-hidden="true" />{es ? "Cel." : "Mobile"} {telefono(s.telefono)}</a>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="pie-redes">
            <h3 id="pie-redes" className={heading}><span className={icono}><Share2 className="size-4" aria-hidden="true" /></span>{es ? "Síguenos" : "Follow us"}</h3>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {redes.map(({ red, nombre, url }) => (
                <a key={red} href={url} target="_blank" rel="noopener noreferrer" aria-label={nombre} className="grid size-10 place-items-center rounded-xl bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"><IconoRed red={red} className="size-5" /></a>
              ))}
              <span className="ml-1 text-sm font-semibold">@armoniabolivia</span>
            </div>
            <a href={LINKTREE_ARMONIA} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground px-4 py-2 text-sm font-semibold text-brand-deep transition-colors hover:bg-brand-light">
              {es ? "Todos nuestros enlaces en Linktree" : "All our links on Linktree"}<ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </section>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10"><p className="container-site py-4 text-center text-xs text-primary-foreground/70">© {new Date().getFullYear()} Asociación Armonía. {t("footer.rights")}</p></div>
    </footer>
  );
}
