import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { SectionHeader } from '../components/ui/SectionHeader';

const FitnessChat = lazy(() => import('../components/ui/FitnessChat').then((module) => ({ default: module.FitnessChat })));

type TrainingDayKey = 'push' | 'pull' | 'legs' | 'rest';

const createWorkoutImage = (title: string, accent: string, subtitle: string, glyph: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#050816"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#050816" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)"/>
      <rect width="1200" height="800" fill="url(#glow)"/>
      <g opacity="0.18" stroke="${accent}" stroke-width="2">
        <path d="M0 120 H1200"/>
        <path d="M0 240 H1200"/>
        <path d="M0 360 H1200"/>
        <path d="M0 480 H1200"/>
        <path d="M0 600 H1200"/>
        <path d="M200 0 V800"/>
        <path d="M400 0 V800"/>
        <path d="M600 0 V800"/>
        <path d="M800 0 V800"/>
        <path d="M1000 0 V800"/>
      </g>
      <circle cx="930" cy="220" r="170" fill="${accent}" fill-opacity="0.14"/>
      <circle cx="930" cy="220" r="100" fill="${accent}" fill-opacity="0.18"/>
      <text x="90" y="150" fill="#e2e8f0" font-family="Orbitron, Arial" font-size="72" letter-spacing="8">${title}</text>
      <text x="92" y="215" fill="${accent}" font-family="Rajdhani, Arial" font-size="30" letter-spacing="6">${subtitle}</text>
      <text x="95" y="620" fill="${accent}" font-family="Orbitron, Arial" font-size="280" font-weight="700" opacity="0.24">${glyph}</text>
      <rect x="88" y="500" rx="18" ry="18" width="340" height="96" fill="#08101f" fill-opacity="0.74" stroke="${accent}" stroke-opacity="0.4"/>
      <text x="120" y="552" fill="#f8fafc" font-family="Rajdhani, Arial" font-size="34">Sequence active</text>
      <text x="120" y="586" fill="#cbd5e1" font-family="Rajdhani, Arial" font-size="24">Adaptive visual protocol // FitOS</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const weeklyRotation: TrainingDayKey[] = ['push', 'pull', 'legs', 'rest', 'push', 'pull', 'rest'];

const dayProfiles: Record<TrainingDayKey, {
  label: string;
  title: string;
  description: string;
  image: string;
  accentClass: string;
}> = {
  push: {
    label: 'Push day',
    title: 'Empuje, potencia y pecho',
    description: 'Un visual dedicado a sesiones de press, hombro y tríceps. Ideal para días de output alto y tensión mecánica dominante.',
    image: createWorkoutImage('PUSH MODE', '#5bf0ff', 'Chest // Shoulder // Triceps', 'P'),
    accentClass: 'from-cyan-400/20 via-cyan-300/8 to-transparent',
  },
  pull: {
    label: 'Pull day',
    title: 'Espalda, dorsales y control',
    description: 'Activa una visual más fría y técnica para tirones, dorsales, bíceps y estabilidad escapular en días de tracción.',
    image: createWorkoutImage('PULL MODE', '#c084fc', 'Back // Rear Delt // Biceps', 'R'),
    accentClass: 'from-fuchsia-400/20 via-violet-400/8 to-transparent',
  },
  legs: {
    label: 'Leg day',
    title: 'Pierna, fuerza base y volumen',
    description: 'Un arte más intenso para sentadilla, bisagra de cadera, glúteo y femoral. Diseñado para el día más demandante.',
    image: createWorkoutImage('LEGS MODE', '#facc15', 'Quads // Glutes // Hamstrings', 'L'),
    accentClass: 'from-yellow-300/24 via-amber-400/8 to-transparent',
  },
  rest: {
    label: 'Recovery day',
    title: 'Descanso, movilidad y recovery',
    description: 'Una imagen más limpia para recordar que la adaptación ocurre recuperando: sueño, pasos, movilidad y control de fatiga.',
    image: createWorkoutImage('RECOVERY', '#34d399', 'Sleep // Mobility // Stress Control', 'Z'),
    accentClass: 'from-emerald-300/20 via-cyan-300/8 to-transparent',
  },
};

const getTodayProfile = () => {
  const todayIndex = new Date().getDay();
  const trainingKey = weeklyRotation[todayIndex] ?? 'rest';

  return dayProfiles[trainingKey];
};

const ChatLoader = () => (
  <section className="rounded-[28px] border border-cyan-300/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.24),0_0_36px_rgba(91,240,255,0.05)] backdrop-blur-xl">
    <div className="border-b border-cyan-300/12 pb-5">
      <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">AI coach chat</p>
      <h3 className="font-display mt-3 text-2xl font-semibold text-white">Asistente fitness</h3>
    </div>
    <div className="mt-6 rounded-3xl border border-cyan-300/12 bg-[#08101f] p-5">
      <div className="space-y-3">
        <div className="h-4 w-44 animate-pulse rounded-full bg-cyan-300/10" />
        <div className="h-4 w-full animate-pulse rounded-full bg-fuchsia-400/10" />
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-cyan-300/10" />
      </div>
    </div>
  </section>
);

const highlights = [
  {
    title: 'Planes guiados por objetivos',
    description: 'Construye rutinas personalizadas con foco en adherencia, progresión y recuperación.',
  },
  {
    title: 'Seguimiento visual premium',
    description: 'Mide consistencia, carga, nutrición y métricas clave en un solo panel.',
  },
  {
    title: 'Escalable para producto real',
    description: 'Arquitectura lista para conectar APIs, autenticación y datos dinámicos.',
  },
];

export const HomePage = () => {
  const todayProfile = getTodayProfile();

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Neon Welcome"
        title="Fitness planning en modo cyberpunk"
        description="Una interfaz futurista con paneles neón, retroiluminación digital y una experiencia visual intensa para entrenamiento, progreso y planes guiados por IA."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="jp-glitch-button rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/16 hover:shadow-[0_0_22px_rgba(91,240,255,0.12)]"
            >
              <span className="jp-glitch-button__glitch" aria-hidden="true" />
              <span className="jp-glitch-button__label">Ir al dashboard</span>
            </Link>
            <Link
              to="/generate-plan"
              className="jp-glitch-button rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/8 px-4 py-3 text-sm font-medium text-fuchsia-100 transition hover:bg-fuchsia-500/14 hover:shadow-[0_0_22px_rgba(217,70,239,0.12)]"
            >
              <span className="jp-glitch-button__glitch" aria-hidden="true" />
              <span className="jp-glitch-button__label">Generar plan</span>
            </Link>
          </div>
        }
      />

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="relative overflow-hidden rounded-[32px] border border-cyan-300/14 bg-[#08101f]/85 p-6 shadow-[0_0_28px_rgba(91,240,255,0.08)] backdrop-blur-xl">
          <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${todayProfile.accentClass}`} aria-hidden="true" />
          <div className="relative z-[1] flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/80">Visual diario inteligente</p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-[0.06em] text-white">{todayProfile.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">{todayProfile.description}</p>

              <div className="mt-5 flex flex-wrap gap-3 text-xs uppercase tracking-[0.24em] text-slate-300">
                <span className="rounded-full border border-cyan-300/14 bg-cyan-400/[0.05] px-3 py-2 text-cyan-100">
                  {todayProfile.label}
                </span>
                <span className="rounded-full border border-fuchsia-400/14 bg-fuchsia-500/[0.05] px-3 py-2 text-fuchsia-100">
                  rotación semanal automática
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/8 bg-white/5 px-4 py-3 text-right shadow-[inset_0_0_18px_rgba(255,255,255,0.03)]">
              <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500">estado del sistema</p>
              <p className="mt-2 text-lg font-semibold text-white">{todayProfile.label}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.24em] text-cyan-200/80">home visual synced</p>
            </div>
          </div>
        </article>

        <article className="relative overflow-hidden rounded-[32px] border border-cyan-300/14 bg-[#07101d]/90 shadow-[0_0_34px_rgba(91,240,255,0.08)]">
          <img
            src={todayProfile.image}
            alt={`Visual del día: ${todayProfile.label}`}
            className="h-full min-h-[320px] w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#02060e] via-[#02060e]/70 to-transparent p-5">
            <p className="text-[11px] uppercase tracking-[0.32em] text-cyan-300/85">fit visual protocol</p>
            <h3 className="font-display mt-2 text-2xl text-white">{todayProfile.label}</h3>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">La imagen cambia automáticamente según la rotación semanal: push, pull, legs o descanso.</p>
          </div>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {highlights.map((item) => (
          <article key={item.title} className="rounded-3xl border border-cyan-300/14 bg-[#0b1224]/80 p-6 shadow-[0_0_24px_rgba(91,240,255,0.06)]">
            <h3 className="text-xl font-semibold text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-300">{item.description}</p>
          </article>
        ))}
      </section>

      <Suspense fallback={<ChatLoader />}>
        <FitnessChat />
      </Suspense>
    </div>
  );
};
