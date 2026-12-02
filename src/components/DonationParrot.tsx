/**
 * Paraba azul y amarilla, ilustrada como el ave emblema de Armonía: frente verde, cara blanca
 * con líneas, pico gris oscuro, pecho amarillo y alas y cola azules. Llega volando,
 * se posa sobre el botón "Donar", mira alrededor, parpadea, salta y se vuelve a ir.
 * Un ciclo dura 14 s. Con "reducir movimiento" activado queda posada y quieta.
 */
const CICLO = "14s";

const estilos = `
.dp-svg { overflow: visible; }
.dp-flight { opacity: 0; }
.dp-folded, .dp-feet { opacity: 1; }
.dp-heart { opacity: 0; }

@media (prefers-reduced-motion: no-preference) {
  .dp-path   { animation: dp-path ${CICLO} cubic-bezier(.45,.05,.35,1) infinite; transform-origin: 62px 100px; }
  .dp-body   { animation: dp-body ${CICLO} ease-in-out infinite; transform-origin: 62px 100px; }
  .dp-flight { animation: dp-flight-show ${CICLO} steps(1, end) infinite; }
  .dp-folded, .dp-feet { animation: dp-folded-show ${CICLO} steps(1, end) infinite; }
  .dp-flap   { animation: dp-flap .34s ease-in-out infinite; transform-origin: 60px 52px; }
  .dp-flap-far { animation-delay: -.06s; }
  .dp-ruffle { animation: dp-ruffle ${CICLO} ease-in-out infinite; transform-origin: 62px 48px; }
  .dp-tail   { animation: dp-tail ${CICLO} ease-in-out infinite; transform-origin: 60px 88px; }
  .dp-head   { animation: dp-head ${CICLO} ease-in-out infinite; transform-origin: 70px 44px; }
  .dp-blink  { animation: dp-blink ${CICLO} linear infinite; transform-origin: 82px 27px; }
  .dp-heart  { animation: dp-heart ${CICLO} ease-out infinite; }
  .dp-heart:nth-child(2) { animation-delay: .35s; }
  .dp-heart:nth-child(3) { animation-delay: .7s; }
}

/* Trayectoria: entra volando desde la izquierda, se posa y sale hacia arriba a la derecha. */
@keyframes dp-path {
  0%   { transform: translate(-280px,-160px) rotate(-6deg); opacity: 0; }
  3%   { opacity: 1; }
  9%   { transform: translate(-140px,-110px) rotate(-4deg); }
  14%  { transform: translate(-34px,-36px) rotate(6deg); }
  17%  { transform: translate(0,0) rotate(0); }
  78%  { transform: translate(0,0) rotate(0); opacity: 1; }
  82%  { transform: translate(10px,-18px) rotate(-8deg); }
  90%  { transform: translate(120px,-120px) rotate(-12deg); }
  97%  { transform: translate(240px,-230px) rotate(-14deg); opacity: 1; }
  98%, 100% { transform: translate(240px,-230px) rotate(-14deg); opacity: 0; }
}
/* Alas abiertas solo mientras vuela; plegadas mientras está posada. */
@keyframes dp-flight-show { 0% { opacity: 1; } 17% { opacity: 0; } 80% { opacity: 1; } }
@keyframes dp-folded-show { 0% { opacity: 0; } 17% { opacity: 1; } 80% { opacity: 0; } }
@keyframes dp-flap {
  0%, 100% { transform: rotate(-32deg); }
  50%      { transform: rotate(42deg) scaleY(.72); }
}
/* Aterrizaje con amortiguación, saltito y agachada antes de despegar. */
@keyframes dp-body {
  0%, 16.5% { transform: none; }
  18%   { transform: translateY(2px) scaleY(.9); }
  20%   { transform: none; }
  59%   { transform: translateY(1px) scaleY(.95); }
  61%   { transform: translateY(-8px); }
  63%   { transform: none; }
  77%   { transform: none; }
  79.5% { transform: translateY(2px) scaleY(.88); }
  80.5%, 100% { transform: none; }
}
@keyframes dp-head {
  0%, 24%   { transform: none; }
  27%, 33%  { transform: rotate(-16deg); }
  37%, 43%  { transform: rotate(12deg); }
  46%       { transform: none; }
  66%       { transform: none; }
  68%       { transform: rotate(22deg) translateY(2px); }
  70%, 100% { transform: none; }
}
@keyframes dp-blink {
  0%, 38%, 39.6%, 52%, 53.6%, 100% { transform: scaleY(0); }
  38.8%, 52.8% { transform: scaleY(1); }
}
@keyframes dp-ruffle {
  0%, 47% { transform: none; }
  49%     { transform: rotate(-12deg); }
  51%     { transform: rotate(4deg); }
  53%, 100% { transform: none; }
}
@keyframes dp-tail {
  0%, 55% { transform: none; }
  56.5%   { transform: rotate(7deg); }
  58%     { transform: rotate(-5deg); }
  59.5%, 100% { transform: none; }
}
/* Corazones que suben del botón cuando el ave aterriza. */
@keyframes dp-heart {
  0%, 17.5% { opacity: 0; transform: translateY(6px) scale(.5); }
  19%       { opacity: 1; transform: translateY(0) scale(.85); }
  30%       { opacity: 0; transform: translateY(-46px) scale(1.1); }
  100%      { opacity: 0; }
}
`;

function AlaAbierta({ lejana = false }: { lejana?: boolean }) {
  return (
    <g className="dp-flight" transform={lejana ? "translate(5 -3)" : undefined}>
      <g className={`dp-flap ${lejana ? "dp-flap-far" : ""}`}>
        <path
          d="M60 50 C52 32 36 18 10 14 C18 22 22 26 24 31 C16 31 10 35 6 41 C13 41 19 43 23 45 C18 48 14 52 12 56 C30 59 46 60 62 58 Z"
          fill={lejana ? "#0b3a85" : "url(#dp-wing)"}
        />
        {!lejana && (
          <g fill="none" stroke="#0b3d91" strokeWidth="1" strokeLinecap="round" opacity=".7">
            <path d="M54 46 C42 36 30 28 14 22" />
            <path d="M52 51 C40 46 28 42 12 42" />
            <path d="M52 56 C40 55 28 55 16 55" />
          </g>
        )}
      </g>
    </g>
  );
}

export function DonationParrot() {
  return (
    <>
      <style>{estilos}</style>
      <svg
        viewBox="0 0 120 110"
        aria-hidden="true"
        className="dp-svg pointer-events-none absolute bottom-[calc(100%-7px)] right-3 h-[66px] w-[72px] drop-shadow-[0_6px_8px_rgba(0,0,0,.25)] md:right-5 md:h-[88px] md:w-[96px]"
      >
        <defs>
          <linearGradient id="dp-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b9be0" />
            <stop offset="1" stopColor="#0f5fb8" />
          </linearGradient>
          <linearGradient id="dp-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd23c" />
            <stop offset=".6" stopColor="#ffc21a" />
            <stop offset="1" stopColor="#f2a90a" />
          </linearGradient>
          <linearGradient id="dp-wing" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a9de4" />
            <stop offset="1" stopColor="#0b4fa8" />
          </linearGradient>
          <linearGradient id="dp-tail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b7fd6" />
            <stop offset="1" stopColor="#0a3f93" />
          </linearGradient>
          <linearGradient id="dp-cabeza" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2fb2e8" />
            <stop offset="1" stopColor="#1580cf" />
          </linearGradient>
        </defs>

        <g className="dp-path">
          <g className="dp-body">
            <AlaAbierta lejana />

            {/* Cola larga y estrecha: azul por encima y amarilla por debajo */}
            <g className="dp-tail">
              <path d="M58 84 C54 94 50 103 47 111 C52 108 57 102 63 92 Z" fill="#f5b70f" />
              <path d="M56 82 C50 94 44 104 39 112 C46 107 54 99 62 88 Z" fill="url(#dp-tail)" />
            </g>

            {/* Cuerpo erguido: dorso azul y pecho amarillo amplio */}
            <path d="M64 40 C55 46 52 60 54 74 C55 84 59 92 65 96 L73 96 C81 90 85 78 84 64 C83 52 78 42 70 39 Z" fill="url(#dp-back)" />
            <path d="M70 41 C80 45 86 57 85 70 C84 82 78 92 70 96 C66 86 65 70 66 56 C66 49 67 44 70 41 Z" fill="url(#dp-belly)" />
            <g fill="none" stroke="#e39a06" strokeWidth=".8" strokeLinecap="round" opacity=".55">
              <path d="M72 58 C75 60 78 60 81 58" />
              <path d="M71 66 C74 68 78 68 82 66" />
              <path d="M71 74 C74 76 77 76 81 74" />
            </g>

            {/* Ala plegada: larga, cubre el costado y baja hasta la cola */}
            <g className="dp-folded">
              <g className="dp-ruffle">
                <path d="M64 44 C56 44 51 54 51 68 C51 82 53 94 52 104 C60 96 67 86 69 72 C71 60 70 48 64 44 Z" fill="url(#dp-wing)" />
                <g fill="none" stroke="#0a3d8a" strokeWidth=".9" strokeLinecap="round" opacity=".75">
                  <path d="M56 56 C60 58 64 58 67 56" />
                  <path d="M55 64 C59 66 64 66 68 64" />
                  <path d="M54 73 C58 75 63 75 67 73" />
                  <path d="M54 82 C57 84 61 84 64 82" />
                  <path d="M54 91 C56 93 58 93 60 91" />
                </g>
                <path d="M59 47 C55 52 54 60 54 68" fill="none" stroke="#7fd0f5" strokeWidth="1" strokeLinecap="round" opacity=".6" />
              </g>
            </g>

            <AlaAbierta />

            {/* Cabeza: frente verde, nuca turquesa, cara blanca con líneas y garganta azul */}
            <g className="dp-head">
              <path d="M60 34 C59 22 67 14 77 14 C86 14 92 20 92 28 C92 36 86 43 77 44 C68 45 61 41 60 34 Z" fill="url(#dp-cabeza)" />
              <path d="M64 21 C68 15 76 13 83 15 C88 17 91 21 92 25 C86 21 79 20 72 21 C69 22 66 22 64 21 Z" fill="#3ca34a" />
              <path d="M67 18 C72 16 78 15 84 17" fill="none" stroke="#78c26a" strokeWidth="1" strokeLinecap="round" opacity=".8" />
              <path d="M76 23 C82 20 89 22 91 28 C92 33 89 37 84 38 C79 38 75 35 74 30 C73 27 74 24 76 23 Z" fill="#f6f8fa" />
              <g stroke="#2d3b4a" strokeWidth=".75" strokeLinecap="round" fill="none">
                <path d="M77 31 C80 31 83 31.5 86 32.5" />
                <path d="M77.5 34 C80 34.2 82.5 34.8 85 35.8" />
                <path d="M78 28.2 C79 28.1 80 28.2 80.6 28.4" />
              </g>
              {/* Ojo con iris amarillo */}
              <circle cx="82" cy="27" r="2.7" fill="#f6c21c" />
              <circle cx="82.3" cy="27" r="1.55" fill="#111" />
              <circle cx="82.9" cy="26.3" r=".55" fill="#fff" />
              <ellipse className="dp-blink" cx="82" cy="27" rx="3.2" ry="3.2" fill="#f6f8fa" />
              {/* Garganta azul bajo el pico */}
              <path d="M76 40 C80 46 88 47 92 41 C88 42 82 41 78 37 Z" fill="#1659b8" />
              {/* Pico grande gris oscuro y curvo */}
              <path d="M88 24 C97 21 105 27 104 38 C103 43 100 45 97 44 C99 38 97 33 91 33 Z" fill="#3b4048" />
              <path d="M91 33 C96 34 99 38 97 44 C93 44 89 39 91 33 Z" fill="#23272e" />
              <path d="M91 26 C96 25 100 28 102 32" fill="none" stroke="#6b717a" strokeWidth=".9" strokeLinecap="round" />
            </g>

            {/* Patas grises aferradas al botón */}
            <g className="dp-feet" stroke="#8a919b" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M63 92 L62 99" />
              <path d="M71 92 L72 99" />
              <path d="M57 100 C59 98 64 98 66 100" />
              <path d="M67 100 C69 98 74 98 77 100" />
            </g>
          </g>
        </g>
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute bottom-full right-11 flex gap-1 text-rose-500 md:right-14">
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 24 24" className="dp-heart size-3.5 md:size-4" fill="currentColor">
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3.1 4.5 6.9 4.5c2.1 0 3.6 1.1 4.6 2.6 1-1.5 2.5-2.6 4.6-2.6 3.8 0 6 3.9 4.5 7.3C19.5 16.4 12 21 12 21z" />
          </svg>
        ))}
      </span>
    </>
  );
}
