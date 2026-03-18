import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generatePlanRequest, persistGeneratedPlanRequest } from '../services/generatePlanService';
import { saveUserProfileRequest } from '../services/userProfileService';
import { useUIStore } from '../store/uiStore';
import { PlanGenerationScreen } from '../components/ui/PlanGenerationScreen';

const createOnboardingVisual = (title: string, accent: string, focus: string, glyph: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#030712"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <radialGradient id="glow" cx="60%" cy="28%" r="58%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#030712" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1200" fill="url(#bg)"/>
      <rect width="900" height="1200" fill="url(#glow)"/>
      <g opacity="0.16" stroke="${accent}" stroke-width="2">
        <path d="M0 140 H900"/>
        <path d="M0 280 H900"/>
        <path d="M0 420 H900"/>
        <path d="M0 560 H900"/>
        <path d="M0 700 H900"/>
        <path d="M0 840 H900"/>
        <path d="M0 980 H900"/>
        <path d="M120 0 V1200"/>
        <path d="M300 0 V1200"/>
        <path d="M480 0 V1200"/>
        <path d="M660 0 V1200"/>
        <path d="M840 0 V1200"/>
      </g>
      <circle cx="645" cy="220" r="180" fill="${accent}" fill-opacity="0.18"/>
      <circle cx="645" cy="220" r="110" fill="${accent}" fill-opacity="0.22"/>
      <text x="78" y="150" fill="#e2e8f0" font-family="Orbitron, Arial" font-size="58" letter-spacing="8">${title}</text>
      <text x="80" y="210" fill="${accent}" font-family="Rajdhani, Arial" font-size="28" letter-spacing="5">${focus}</text>
      <text x="88" y="930" fill="${accent}" font-family="Orbitron, Arial" font-size="340" font-weight="700" opacity="0.24">${glyph}</text>
      <rect x="76" y="770" rx="24" ry="24" width="360" height="130" fill="#08101f" fill-opacity="0.74" stroke="${accent}" stroke-opacity="0.42"/>
      <text x="112" y="830" fill="#f8fafc" font-family="Rajdhani, Arial" font-size="34">Goal-driven onboarding</text>
      <text x="112" y="868" fill="#cbd5e1" font-family="Rajdhani, Arial" font-size="24">Adaptive setup // Cyber fitness stack</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const objectiveOptions = [
  {
    value: 'lose-fat',
    title: 'Perder grasa',
    description: 'Déficit sostenible, adherencia alta y control de fatiga.',
  },
  {
    value: 'build-muscle',
    title: 'Ganar músculo',
    description: 'Hipertrofia progresiva, volumen útil y recuperación estratégica.',
  },
  {
    value: 'recomposition',
    title: 'Recomposición',
    description: 'Mejorar composición corporal manteniendo rendimiento estable.',
  },
  {
    value: 'performance',
    title: 'Rendimiento',
    description: 'Más fuerza, capacidad y performance específica.',
  },
  {
    value: 'healthy-habits',
    title: 'Hábitos saludables',
    description: 'Constancia, energía diaria y mejor estilo de vida.',
  },
] as const;

const dayOptions = ['3', '4', '5', '6+'] as const;
const preferenceOptions = [
  { value: 'push-pull-legs', label: 'Push / Pull / Legs' },
  { value: 'upper-lower', label: 'Upper / Lower' },
  { value: 'full-body', label: 'Full body' },
  { value: 'hybrid', label: 'Híbrido' },
] as const;
const levelOptions = [
  { value: 'beginner', label: 'Principiante' },
  { value: 'intermediate', label: 'Intermedio' },
  { value: 'advanced', label: 'Avanzado' },
] as const;

const objectiveHeroMap = {
  'lose-fat': {
    accent: 'text-cyan-200',
    chip: 'Déficit inteligente',
    image: createOnboardingVisual('CUT PROTOCOL', '#5bf0ff', 'Fat loss // metabolic control', 'C'),
  },
  'build-muscle': {
    accent: 'text-fuchsia-200',
    chip: 'Hipertrofia útil',
    image: createOnboardingVisual('BULK PROTOCOL', '#ff4fd8', 'Lean mass // progressive overload', 'M'),
  },
  recomposition: {
    accent: 'text-violet-200',
    chip: 'Recomp inteligente',
    image: createOnboardingVisual('RECOMP MODE', '#a78bfa', 'Body recomposition // precision', 'R'),
  },
  performance: {
    accent: 'text-amber-200',
    chip: 'Performance first',
    image: createOnboardingVisual('POWER MODE', '#facc15', 'Strength // speed // output', 'P'),
  },
  'healthy-habits': {
    accent: 'text-emerald-200',
    chip: 'Base saludable',
    image: createOnboardingVisual('RESET MODE', '#34d399', 'Recovery // rhythm // consistency', 'H'),
  },
} as const;

type OnboardingStep = 0 | 1 | 2 | 3;

const onboardingSteps = [
  {
    eyebrow: 'step 01',
    title: 'Identidad base',
    description: 'Conocemos quién eres, tu edad y tus métricas base para iniciar la personalización.',
  },
  {
    eyebrow: 'step 02',
    title: 'Objetivo principal',
    description: 'Selecciona el objetivo dominante que quieres priorizar en esta etapa.',
  },
  {
    eyebrow: 'step 03',
    title: 'Perfil de entrenamiento',
    description: 'Ajustamos nivel, frecuencia semanal y estructura preferida.',
  },
  {
    eyebrow: 'step 04',
    title: 'Resumen final',
    description: 'Revisamos tu configuración antes de entrar al dashboard.',
  },
] as const;

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const onboarding = useUIStore((state) => state.onboarding);
  const setOnboardingField = useUIStore((state) => state.setOnboardingField);
  const completeOnboarding = useUIStore((state) => state.completeOnboarding);
  const hydrateProfileFromServer = useUIStore((state) => state.hydrateProfileFromServer);
  const setGeneratePlanLoading = useUIStore((state) => state.setGeneratePlanLoading);
  const setGeneratePlanResult = useUIStore((state) => state.setGeneratePlanResult);
  const setGeneratePlanError = useUIStore((state) => state.setGeneratePlanError);
  const backendHealth = useUIStore((state) => state.backendHealth);
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(0);
  const [isFinishingSetup, setIsFinishingSetup] = useState(false);

  const isValid = useMemo(() => {
    const weight = Number(onboarding.weight);
    const height = Number(onboarding.height);
    const age = Number(onboarding.age);

    return (
      onboarding.name.trim().length >= 2 &&
      !Number.isNaN(weight) && weight >= 30 && weight <= 300 &&
      !Number.isNaN(height) && height >= 120 && height <= 230 &&
      !Number.isNaN(age) && age >= 14 && age <= 100
    );
  }, [onboarding.age, onboarding.height, onboarding.name, onboarding.weight]);
  const heroVisual = objectiveHeroMap[onboarding.objective];
  const currentStepMeta = onboardingSteps[currentStep];
  const progressValue = ((currentStep + 1) / onboardingSteps.length) * 100;

  const isStepValid = useMemo(() => {
    switch (currentStep) {
      case 0:
        return isValid;
      case 1:
        return Boolean(onboarding.objective);
      case 2:
        return Boolean(onboarding.level && onboarding.trainingDays && onboarding.preference);
      case 3:
        return isValid;
      default:
        return false;
    }
  }, [currentStep, isValid, onboarding.level, onboarding.name, onboarding.objective, onboarding.preference, onboarding.trainingDays]);

  const handleNextStep = () => {
    if (!isStepValid || currentStep >= onboardingSteps.length - 1) {
      return;
    }

    setCurrentStep((step) => (step + 1) as OnboardingStep);
  };

  const handlePreviousStep = () => {
    if (currentStep === 0) {
      return;
    }

    setCurrentStep((step) => (step - 1) as OnboardingStep);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValid || isFinishingSetup) {
      return;
    }

    const generatePlanPayload = {
      weight: onboarding.weight,
      height: onboarding.height,
      age: onboarding.age,
      goal:
        onboarding.objective === 'build-muscle'
          ? 'build-muscle'
          : onboarding.objective === 'performance'
            ? 'performance'
            : onboarding.objective === 'healthy-habits'
              ? 'maintenance'
              : 'lose-fat',
      level: onboarding.level,
      trainingDays: onboarding.trainingDays,
    } as const;

    setIsFinishingSetup(true);
    setGeneratePlanError(null);
    setGeneratePlanLoading(true);

    try {
      const savedProfile = await saveUserProfileRequest({
        ...onboarding,
        completed: true,
      });
      hydrateProfileFromServer(savedProfile);
    } catch {
      // Si backend falla, mantenemos persistencia local existente.
    }

    try {
      if (backendHealth.status !== 'offline') {
        const generatedPlan = await generatePlanRequest(generatePlanPayload);
        setGeneratePlanResult(generatedPlan);

        try {
          const persistedPlan = await persistGeneratedPlanRequest(generatePlanPayload);
          setGeneratePlanResult(persistedPlan);
        } catch {
          // Si falla la persistencia, mantenemos el plan ya generado en memoria.
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo generar el plan inicial desde el onboarding.';
      setGeneratePlanError(message);
    } finally {
      setGeneratePlanLoading(false);
      setIsFinishingSetup(false);
    }

    completeOnboarding();
    navigate('/dashboard', { replace: true });
  };

  return (
    <>
      <PlanGenerationScreen active={isFinishingSetup} />
      <div className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,rgba(91,240,255,0.18),transparent_18%),radial-gradient(circle_at_right,rgba(255,79,216,0.12),transparent_22%),linear-gradient(180deg,#040712_0%,#0a1020_54%,#050816_100%)] px-4 py-10 text-white">
      <section className="w-full max-w-6xl overflow-hidden rounded-[36px] border border-cyan-300/14 bg-[#07101d]/88 shadow-[0_0_0_1px_rgba(91,240,255,0.08),0_20px_90px_rgba(0,0,0,0.45),0_0_60px_rgba(91,240,255,0.06)] backdrop-blur-xl">
        <div className="grid gap-0 xl:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative overflow-hidden border-b border-cyan-300/10 bg-[#050b16] p-8 xl:border-b-0 xl:border-r">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(91,240,255,0.16),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.18),transparent_28%)]" />
            <div className="relative z-[1] space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.34em] text-cyan-300/80">Onboarding protocol</p>
                <h1 className="font-display mt-4 text-4xl font-semibold tracking-[0.06em] text-white">Cuéntame tus objetivos</h1>
                <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
                  Antes de entrar al panel, configuramos tu base: objetivo principal, experiencia, frecuencia semanal y preferencia de entrenamiento.
                </p>
              </div>

              <article className="jp-onboarding-hero relative overflow-hidden rounded-[32px] border border-cyan-300/16 bg-[#07101d]/90 shadow-[0_0_28px_rgba(91,240,255,0.08)]">
                <img
                  src={heroVisual.image}
                  alt="Visual de onboarding fitness"
                  className="h-[360px] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/52 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full border border-cyan-300/16 bg-cyan-400/[0.05] px-3 py-1 text-[10px] uppercase tracking-[0.28em] text-cyan-100/85">
                      setup inmersivo
                    </span>
                    <span className={`rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-[0.28em] ${heroVisual.accent}`}>
                      {heroVisual.chip}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl text-white">Tu panel empieza con una lectura rápida de tu objetivo</h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">
                    Esta zona cambia visualmente según la meta seleccionada para que el onboarding se sienta más vivo, más premium y más personalizado.
                  </p>
                </div>
              </article>

              <div className="grid grid-cols-3 gap-3">
                <div className="jp-onboarding-stat rounded-3xl border border-cyan-300/14 bg-cyan-400/[0.04] p-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-cyan-300/80">Goal</p>
                  <p className="mt-3 text-lg font-semibold text-white">{objectiveOptions.find((option) => option.value === onboarding.objective)?.title}</p>
                </div>
                <div className="jp-onboarding-stat rounded-3xl border border-fuchsia-400/14 bg-fuchsia-500/[0.04] p-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-fuchsia-200/80">Level</p>
                  <p className="mt-3 text-lg font-semibold text-white">{levelOptions.find((option) => option.value === onboarding.level)?.label}</p>
                </div>
                <div className="jp-onboarding-stat rounded-3xl border border-emerald-300/14 bg-emerald-400/[0.04] p-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-emerald-200/80">Days</p>
                  <p className="mt-3 text-lg font-semibold text-white">{onboarding.trainingDays}/sem</p>
                </div>
              </div>

              <div className="grid gap-3">
                <div className="rounded-3xl border border-cyan-300/14 bg-cyan-400/[0.04] p-4">
                  <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">Objetivo detectado</p>
                  <p className="mt-3 text-lg font-semibold text-white">
                    {objectiveOptions.find((option) => option.value === onboarding.objective)?.title}
                  </p>
                </div>
                <div className="rounded-3xl border border-fuchsia-400/14 bg-fuchsia-500/[0.04] p-4">
                  <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-200/80">Frecuencia semanal</p>
                  <p className="mt-3 text-lg font-semibold text-white">{onboarding.trainingDays} días</p>
                </div>
              </div>
            </div>
          </aside>

          <form className="space-y-8 p-8" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">{currentStepMeta.eyebrow}</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">{currentStepMeta.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{currentStepMeta.description}</p>
                </div>
                <div className="rounded-2xl border border-cyan-300/14 bg-cyan-400/[0.04] px-4 py-3 text-right">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">progreso</p>
                    <p className="mt-2 text-lg font-semibold text-white">{isFinishingSetup ? 'Sync…' : `${currentStep + 1} / ${onboardingSteps.length}`}</p>
                </div>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/6">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,#5bf0ff_0%,#ff4fd8_100%)] transition-all duration-500" style={{ width: `${progressValue}%` }} />
              </div>
            </div>

            <div className="min-h-[340px] rounded-[28px] border border-cyan-300/12 bg-[#091221]/70 p-6">
              {currentStep === 0 ? (
                <div className="grid gap-6 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Nombre</span>
                    <input
                      type="text"
                      value={onboarding.name}
                      onChange={(event) => setOnboardingField('name', event.target.value)}
                      placeholder="Ej. Pablo"
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30 focus:shadow-[0_0_18px_rgba(91,240,255,0.08)]"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Edad</span>
                    <input
                      type="number"
                      min="14"
                      max="100"
                      step="1"
                      value={onboarding.age}
                      onChange={(event) => setOnboardingField('age', event.target.value)}
                      placeholder="Ej. 29"
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Peso (kg)</span>
                    <input
                      type="number"
                      min="30"
                      max="300"
                      step="0.1"
                      value={onboarding.weight}
                      onChange={(event) => setOnboardingField('weight', event.target.value)}
                      placeholder="Ej. 78.5"
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Altura (cm)</span>
                    <input
                      type="number"
                      min="120"
                      max="230"
                      step="1"
                      value={onboarding.height}
                      onChange={(event) => setOnboardingField('height', event.target.value)}
                      placeholder="Ej. 175"
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    />
                  </label>

                  <div className="md:col-span-2 rounded-3xl border border-cyan-300/14 bg-cyan-400/[0.04] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">Lectura inicial</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      Con tu nombre, edad, peso y altura empezamos a adaptar mejor el perfil inicial, los resúmenes del dashboard y la base del plan.
                    </p>
                  </div>
                </div>
              ) : null}

              {currentStep === 1 ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Objetivo principal</p>
                  <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {objectiveOptions.map((option) => {
                      const isActive = onboarding.objective === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setOnboardingField('objective', option.value)}
                          className={[
                            'rounded-3xl border p-4 text-left transition',
                            isActive
                              ? 'border-cyan-300/30 bg-cyan-400/[0.08] shadow-[0_0_24px_rgba(91,240,255,0.08)]'
                              : 'border-white/8 bg-white/[0.02] hover:border-fuchsia-400/18 hover:bg-fuchsia-500/[0.03]',
                          ].join(' ')}
                        >
                          <p className="text-base font-semibold text-white">{option.title}</p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">{option.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {currentStep === 2 ? (
                <div className="grid gap-6 md:grid-cols-3">
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Nivel</span>
                    <select
                      value={onboarding.level}
                      onChange={(event) => setOnboardingField('level', event.target.value as typeof onboarding.level)}
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    >
                      {levelOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Días de entrenamiento</span>
                    <select
                      value={onboarding.trainingDays}
                      onChange={(event) => setOnboardingField('trainingDays', event.target.value as typeof onboarding.trainingDays)}
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    >
                      {dayOptions.map((option) => (
                        <option key={option} value={option}>
                          {option} días
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-[0.28em] text-slate-400">Preferencia</span>
                    <select
                      value={onboarding.preference}
                      onChange={(event) => setOnboardingField('preference', event.target.value as typeof onboarding.preference)}
                      className="min-h-12 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none transition focus:border-cyan-300/30"
                    >
                      {preferenceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : null}

              {currentStep === 3 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-cyan-300/14 bg-cyan-400/[0.04] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">Nombre</p>
                    <p className="mt-3 text-lg font-semibold text-white">{onboarding.name || 'Pendiente'}</p>
                  </div>
                  <div className="rounded-3xl border border-fuchsia-400/14 bg-fuchsia-500/[0.04] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-200/80">Edad</p>
                    <p className="mt-3 text-lg font-semibold text-white">{onboarding.age || 'Pendiente'} años</p>
                  </div>
                  <div className="rounded-3xl border border-violet-400/14 bg-violet-500/[0.04] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-violet-200/80">Objetivo</p>
                    <p className="mt-3 text-lg font-semibold text-white">{objectiveOptions.find((option) => option.value === onboarding.objective)?.title}</p>
                  </div>
                  <div className="rounded-3xl border border-emerald-400/14 bg-emerald-500/[0.04] p-5">
                    <p className="text-xs uppercase tracking-[0.28em] text-emerald-200/80">Peso / altura</p>
                    <p className="mt-3 text-lg font-semibold text-white">{onboarding.weight || '--'} kg · {onboarding.height || '--'} cm</p>
                  </div>
                  <div className="rounded-3xl border border-cyan-300/14 bg-cyan-400/[0.04] p-5 md:col-span-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">Estructura preferida</p>
                    <p className="mt-3 text-lg font-semibold text-white">{preferenceOptions.find((option) => option.value === onboarding.preference)?.label}</p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      Si todo se ve bien, ya puedes entrar al dashboard con una base personalizada para el resto de la experiencia.
                    </p>
                  </div>
                  <div className="rounded-3xl border border-fuchsia-400/14 bg-fuchsia-500/[0.04] p-5 md:col-span-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-fuchsia-200/80">Frecuencia</p>
                    <p className="mt-3 text-lg font-semibold text-white">{onboarding.trainingDays} días / semana</p>
                  </div>
                </div>
              ) : null}
            </div>

            {!isStepValid ? (
              <div className="rounded-2xl border border-amber-300/18 bg-amber-300/8 px-4 py-3 text-sm text-amber-100">
                {currentStep === 0
                  ? 'Completa nombre, edad, peso y altura con valores válidos para continuar.'
                  : 'Completa este paso para avanzar al siguiente.'}
              </div>
            ) : null}

            {isFinishingSetup ? (
              <div className="rounded-2xl border border-cyan-300/18 bg-cyan-400/[0.06] px-4 py-3 text-sm text-cyan-100">
                Guardando perfil y generando tu primer plan personalizado...
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cyan-300/10 pt-6">
              <p className="text-sm text-slate-400">Esta encuesta nos ayuda a personalizar la experiencia inicial y el enfoque del plan.</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  disabled={currentStep === 0 || isFinishingSetup}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Atrás
                </button>

                {currentStep < onboardingSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={!isStepValid || isFinishingSetup}
                    className="jp-glitch-button rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/16 hover:shadow-[0_0_20px_rgba(91,240,255,0.10)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="jp-glitch-button__glitch" aria-hidden="true" />
                    <span className="jp-glitch-button__label">Siguiente</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!isValid || isFinishingSetup}
                    className="jp-glitch-button rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-5 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/16 hover:shadow-[0_0_20px_rgba(91,240,255,0.10)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="jp-glitch-button__glitch" aria-hidden="true" />
                    <span className="jp-glitch-button__label">{isFinishingSetup ? 'Creando plan inicial…' : 'Entrar al dashboard'}</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </section>
      </div>
    </>
  );
};