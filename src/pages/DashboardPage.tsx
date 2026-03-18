import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlanCard } from '../components/ui/PlanCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { WeeklyCalendar, type WeeklyTrainingDay } from '../components/ui/WeeklyCalendar';
import { dashboardStats } from '../services/fitnessData';
import { getLatestPlanRequest } from '../services/generatePlanService';
import { getUserProfileRequest, saveUserProfileRequest } from '../services/userProfileService';
import { useUIStore } from '../store/uiStore';

const weeklyCalendarDays = [
  {
    day: 'Lunes',
    shortLabel: 'MON',
    workout: 'Upper Strength',
    focus: 'Pecho, espalda y hombro con énfasis en fuerza técnica.',
    status: 'done' as const,
    time: '07:00',
  },
  {
    day: 'Martes',
    shortLabel: 'TUE',
    workout: 'Lower Power',
    focus: 'Glúteo, femoral y core con trabajo de potencia controlada.',
    status: 'done' as const,
    time: '07:00',
  },
  {
    day: 'Miércoles',
    shortLabel: 'WED',
    workout: 'Movilidad + Cardio Zone 2',
    focus: 'Recuperación activa para sostener adherencia y rendimiento.',
    status: 'upcoming' as const,
    time: '18:30',
  },
  {
    day: 'Jueves',
    shortLabel: 'THU',
    workout: 'Push Hypertrophy',
    focus: 'Volumen moderado con foco en pecho, hombro y tríceps.',
    status: 'upcoming' as const,
    time: '07:00',
  },
  {
    day: 'Viernes',
    shortLabel: 'FRI',
    workout: 'Pull + Core',
    focus: 'Espalda, bíceps y estabilidad lumbo-pélvica.',
    status: 'upcoming' as const,
    time: '07:30',
  },
  {
    day: 'Sábado',
    shortLabel: 'SAT',
    workout: 'Legs Conditioning',
    focus: 'Trabajo metabólico de tren inferior y capacidad aeróbica.',
    status: 'upcoming' as const,
    time: '10:00',
  },
  {
    day: 'Domingo',
    shortLabel: 'SUN',
    workout: 'Descanso',
    focus: 'Recuperación total, movilidad ligera y descanso estratégico.',
    status: 'rest' as const,
    time: 'Libre',
  },
];

export const DashboardPage = () => {
  const user = useUIStore((state) => state.user);
  const onboarding = useUIStore((state) => state.onboarding);
  const setOnboardingField = useUIStore((state) => state.setOnboardingField);
  const updateProfileFromOnboarding = useUIStore((state) => state.updateProfileFromOnboarding);
  const hydrateProfileFromServer = useUIStore((state) => state.hydrateProfileFromServer);
  const planResult = useUIStore((state) => state.generatePlanResult);
  const isFetchingCurrentPlan = useUIStore((state) => state.isFetchingCurrentPlan);
  const currentPlanError = useUIStore((state) => state.currentPlanError);
  const setResult = useUIStore((state) => state.setGeneratePlanResult);
  const setCurrentPlanLoading = useUIStore((state) => state.setCurrentPlanLoading);
  const setCurrentPlanError = useUIStore((state) => state.setCurrentPlanError);
  const backendHealth = useUIStore((state) => state.backendHealth);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<WeeklyTrainingDay>(weeklyCalendarDays[0]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentPlan = async () => {
      try {
        setCurrentPlanLoading(true);
        setCurrentPlanError(null);

        const latestPlan = await getLatestPlanRequest();

        if (isMounted && latestPlan) {
          setResult(latestPlan);
        }
      } catch (error) {
        if (isMounted) {
          const message = error instanceof Error ? error.message : 'No se pudo cargar el plan actual.';
          setCurrentPlanError(message);
        }
      } finally {
        if (isMounted) {
          setCurrentPlanLoading(false);
        }
      }
    };

    const loadPersistedProfile = async () => {
      try {
        const profile = await getUserProfileRequest();

        if (isMounted && profile) {
          hydrateProfileFromServer(profile);
        }
      } catch {
        // fallback silencioso a estado local
      }
    };

    void loadCurrentPlan();
    void loadPersistedProfile();

    return () => {
      isMounted = false;
    };
  }, [hydrateProfileFromServer, setCurrentPlanError, setCurrentPlanLoading, setResult]);

  const currentPlanName = planResult?.planName ?? 'Plan premium pendiente de generación';
  const currentPlanSummary =
    planResult?.summary ??
    'Genera tu primer plan para desbloquear rutina semanal, dieta y recomendaciones personalizadas dentro del dashboard.';

  const routineItems =
    planResult?.weeklyRoutine ?? [
      {
        title: 'Rutina semanal no disponible todavía',
        subtitle: 'Genera un plan para ver aquí tus sesiones',
        details: ['Organiza tus días de entrenamiento', 'Recibe bloques por objetivo', 'Visualiza el plan actual en tiempo real'],
      },
    ];

  const dietItems =
    planResult?.diet ?? [
      {
        title: 'Dieta no disponible todavía',
        subtitle: 'Aparecerá al generar el plan',
        details: ['Macros orientados a tu objetivo', 'Comidas estructuradas con claridad', 'Base lista para feedback desde API'],
      },
    ];

  const dailyRoutineItems = useMemo(() => {
    const matchedRoutine = routineItems.find((item) => {
      const normalizedTitle = item.title.toLowerCase();
      const normalizedWorkout = selectedCalendarDay.workout.toLowerCase();
      const normalizedDay = selectedCalendarDay.day.toLowerCase();

      return (
        normalizedTitle.includes(normalizedWorkout) ||
        normalizedWorkout.includes(normalizedTitle) ||
        normalizedTitle.includes(normalizedDay)
      );
    });

    if (matchedRoutine) {
      return [matchedRoutine];
    }

    return [
      {
        title: selectedCalendarDay.workout,
        subtitle: `${selectedCalendarDay.day} · ${selectedCalendarDay.time}`,
        details: [selectedCalendarDay.focus, 'Usa tu plan generado para sincronizar aquí ejercicios, series y reps exactos por día.'],
      },
    ];
  }, [routineItems, selectedCalendarDay]);

  const summaryCards = [
    ...dashboardStats,
    {
      label: 'Estado del plan',
      value: isFetchingCurrentPlan ? 'Cargando' : planResult ? 'Activo' : 'Pendiente',
      trend: currentPlanError
        ? 'Revisa la conexión con el backend'
        : planResult
          ? 'Plan cargado en dashboard'
          : 'Genera el plan inicial',
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Neural Dashboard"
        title="Centro de control corporal"
        description="Supervisa tu sistema físico con métricas holográficas, bloques tácticos de progreso y acceso instantáneo a tus planes, recuperación y evolución." 
        actions={
          <Link
            to="/progress"
            className="jp-glitch-button rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-sm font-medium text-cyan-100 transition hover:bg-cyan-400/16 hover:shadow-[0_0_22px_rgba(91,240,255,0.12)]"
          >
            <span className="jp-glitch-button__glitch" aria-hidden="true" />
            <span className="jp-glitch-button__label">Ver progreso</span>
          </Link>
        }
      />

      {backendHealth.status === 'online' && backendHealth.demoMode ? (
        <div className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/10 px-4 py-3 text-sm text-fuchsia-100 shadow-[0_0_18px_rgba(217,70,239,0.10)]">
          Tu panel está sincronizado y listo para seguir tu progreso.
        </div>
      ) : null}

      {backendHealth.status === 'offline' ? (
        <div className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
          Ahora mismo no se pudo actualizar tu información. Puedes seguir navegando y reintentar más tarde.
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[28px] border border-cyan-300/16 bg-[linear-gradient(135deg,rgba(91,240,255,0.12),rgba(255,0,122,0.08),rgba(255,255,255,0.03))] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.3),0_0_42px_rgba(91,240,255,0.08)]">
          <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/80">Plan actual</p>
          <h3 className="font-display mt-4 text-3xl font-semibold tracking-tight text-white">{currentPlanName}</h3>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">{currentPlanSummary}</p>

          {currentPlanError ? (
            <div className="mt-4 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
              {currentPlanError}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-2xl border border-cyan-300/14 bg-[#07111f]/70 px-4 py-3 text-sm text-slate-100">
              Usuario: <span className="font-medium text-white">{user.name}</span>
            </div>
            <div className="rounded-2xl border border-fuchsia-400/14 bg-[#12081d]/70 px-4 py-3 text-sm text-slate-100">
              Objetivo: <span className="font-medium text-white">{user.goal}</span>
            </div>
            <div className="rounded-2xl border border-yellow-300/18 bg-[#181809]/70 px-4 py-3 text-sm text-slate-100">
              Nivel: <span className="font-medium text-white">{user.level}</span>
            </div>
            <div className="rounded-2xl border border-emerald-300/18 bg-[#071611]/70 px-4 py-3 text-sm text-slate-100">
              Peso/altura: <span className="font-medium text-white">{user.weight || '--'} kg · {user.height || '--'} cm</span>
            </div>
            <div className="rounded-2xl border border-fuchsia-400/18 bg-[#180a18]/70 px-4 py-3 text-sm text-slate-100">
              Edad: <span className="font-medium text-white">{user.age || '--'} años</span>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-cyan-300/12 bg-[#07111f]/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/80">Perfil editable</p>
                <h4 className="mt-2 text-lg font-semibold text-white">Objetivo, peso, edad y altura</h4>
              </div>

              <button
                type="button"
                onClick={async () => {
                  if (isEditingProfile) {
                    updateProfileFromOnboarding();

                    try {
                      const savedProfile = await saveUserProfileRequest({
                        ...onboarding,
                        completed: true,
                      });
                      hydrateProfileFromServer(savedProfile);
                    } catch {
                      // dejamos edición local si backend falla
                    }
                  }

                  setIsEditingProfile((value) => !value);
                }}
                className="jp-glitch-button rounded-2xl border border-fuchsia-400/24 bg-fuchsia-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-fuchsia-100 transition hover:bg-fuchsia-500/16"
              >
                <span className="jp-glitch-button__glitch" aria-hidden="true" />
                <span className="jp-glitch-button__label">{isEditingProfile ? 'Guardar cambios' : 'Editar datos'}</span>
              </button>
            </div>

            {isEditingProfile ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-slate-400">Objetivo</span>
                  <select
                    value={onboarding.objective}
                    onChange={(event) => setOnboardingField('objective', event.target.value as typeof onboarding.objective)}
                    className="min-h-11 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none"
                  >
                    <option value="lose-fat">Perder grasa</option>
                    <option value="build-muscle">Ganar músculo</option>
                    <option value="recomposition">Recomposición</option>
                    <option value="performance">Rendimiento</option>
                    <option value="healthy-habits">Hábitos saludables</option>
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-slate-400">Peso</span>
                  <input
                    type="number"
                    value={onboarding.weight}
                    onChange={(event) => setOnboardingField('weight', event.target.value)}
                    className="min-h-11 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-slate-400">Altura</span>
                  <input
                    type="number"
                    value={onboarding.height}
                    onChange={(event) => setOnboardingField('height', event.target.value)}
                    className="min-h-11 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-slate-400">Edad</span>
                  <input
                    type="number"
                    value={onboarding.age}
                    onChange={(event) => setOnboardingField('age', event.target.value)}
                    className="min-h-11 w-full rounded-2xl border border-cyan-300/14 bg-[#0a1322] px-4 text-sm text-white outline-none"
                  />
                </label>
              </div>
            ) : null}
          </div>
        </article>

        <article className="rounded-[28px] border border-fuchsia-400/14 bg-[#0a1222]/78 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.24),0_0_32px_rgba(217,70,239,0.06)]">
          <p className="text-xs uppercase tracking-[0.32em] text-fuchsia-300/80">Acceso rápido</p>
          <h3 className="font-display mt-4 text-2xl font-semibold text-white">Progreso y seguimiento</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Consulta evolución corporal, adherencia y rendimiento para validar que el plan actual sigue alineado con tu objetivo.
          </p>

          <div className="mt-6 space-y-3">
            <Link
              to="/progress"
              className="flex items-center justify-between rounded-2xl border border-cyan-300/14 bg-[#0d1628] px-4 py-4 text-sm text-slate-100 transition hover:-translate-y-0.5 hover:border-cyan-300/28 hover:bg-cyan-400/[0.06] hover:shadow-[0_0_22px_rgba(91,240,255,0.08)]"
            >
              <span>Ir a la página de progreso</span>
              <span className="text-cyan-200">→</span>
            </Link>

            <Link
              to="/generate-plan"
              className="flex items-center justify-between rounded-2xl border border-fuchsia-400/14 bg-[#160d23] px-4 py-4 text-sm text-slate-100 transition hover:-translate-y-0.5 hover:border-fuchsia-400/28 hover:bg-fuchsia-500/[0.06] hover:shadow-[0_0_22px_rgba(217,70,239,0.08)]"
            >
              <span>Actualizar o regenerar plan</span>
              <span className="text-fuchsia-200">→</span>
            </Link>
          </div>
        </article>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((stat) => (
          <article
            key={stat.label}
            className="rounded-3xl border border-cyan-300/12 bg-[#0b1224]/78 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.18),0_0_24px_rgba(91,240,255,0.04)]"
          >
            <p className="text-sm text-slate-400">{stat.label}</p>
            <p className="font-display mt-4 text-3xl font-semibold text-white">{stat.value}</p>
            <p className="mt-2 text-sm text-cyan-200">{stat.trend}</p>
          </article>
        ))}
      </section>

      <WeeklyCalendar days={weeklyCalendarDays} onSelectDay={setSelectedCalendarDay} />

      <PlanCard
        title={`Rutina del ${selectedCalendarDay.day}`}
        eyebrow="Daily session"
        items={dailyRoutineItems}
        emptyMessage="Selecciona un día para revisar la sesión que corresponde."
      />

      <section className="grid gap-6 xl:grid-cols-2">
        <PlanCard title="Rutina semanal" eyebrow="Current training" items={routineItems} />
        <PlanCard title="Dieta" eyebrow="Current nutrition" items={dietItems} />
      </section>
    </div>
  );
};
