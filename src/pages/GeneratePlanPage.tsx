import { useMemo, useState } from 'react';
import { PlanCard } from '../components/ui/PlanCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { generatePlanRequest, persistGeneratedPlanRequest } from '../services/generatePlanService';
import { useUIStore, type FitnessGoal, type FitnessLevel } from '../store/uiStore';

const goalOptions: Array<{ value: FitnessGoal; label: string }> = [
  { value: 'lose-fat', label: 'Perder grasa' },
  { value: 'build-muscle', label: 'Ganar masa muscular' },
  { value: 'maintenance', label: 'Mantenimiento' },
  { value: 'performance', label: 'Rendimiento deportivo' },
];

const levelOptions: Array<{ value: FitnessLevel; label: string }> = [
  { value: 'beginner', label: 'Principiante' },
  { value: 'intermediate', label: 'Intermedio' },
  { value: 'advanced', label: 'Avanzado' },
];

type FieldErrors = Partial<Record<'weight' | 'height' | 'age' | 'goal' | 'level', string>>;

const validateForm = (values: {
  weight: string;
  height: string;
  age: string;
  goal: FitnessGoal;
  level: FitnessLevel;
}): FieldErrors => {
  const errors: FieldErrors = {};
  const weight = Number(values.weight);
  const height = Number(values.height);
  const age = Number(values.age);

  if (!values.weight || Number.isNaN(weight) || weight < 30 || weight > 300) {
    errors.weight = 'Introduce un peso válido entre 30 y 300 kg.';
  }

  if (!values.height || Number.isNaN(height) || height < 120 || height > 230) {
    errors.height = 'Introduce una altura válida entre 120 y 230 cm.';
  }

  if (!values.age || Number.isNaN(age) || age < 14 || age > 100) {
    errors.age = 'Introduce una edad válida entre 14 y 100 años.';
  }

  if (!values.goal) {
    errors.goal = 'Selecciona un objetivo.';
  }

  if (!values.level) {
    errors.level = 'Selecciona un nivel.';
  }

  return errors;
};

const inputClassName =
  'mt-2 w-full rounded-2xl border border-cyan-300/14 bg-[#091121] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/35 focus:bg-[#0d1830] focus:shadow-[0_0_18px_rgba(91,240,255,0.08)]';

export const GeneratePlanPage = () => {
  const form = useUIStore((state) => state.generatePlanForm);
  const result = useUIStore((state) => state.generatePlanResult);
  const apiError = useUIStore((state) => state.generatePlanError);
  const isGenerating = useUIStore((state) => state.isGeneratingPlan);
  const setField = useUIStore((state) => state.setGeneratePlanField);
  const setLoading = useUIStore((state) => state.setGeneratePlanLoading);
  const setError = useUIStore((state) => state.setGeneratePlanError);
  const setResult = useUIStore((state) => state.setGeneratePlanResult);
  const backendHealth = useUIStore((state) => state.backendHealth);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const summaryCards = useMemo(
    () => [
      { label: 'Objetivo actual', value: goalOptions.find((option) => option.value === form.goal)?.label ?? '-' },
      { label: 'Nivel actual', value: levelOptions.find((option) => option.value === form.level)?.label ?? '-' },
      { label: 'Peso registrado', value: form.weight ? `${form.weight} kg` : 'Pendiente' },
      { label: 'Altura registrada', value: form.height ? `${form.height} cm` : 'Pendiente' },
    ],
    [form.goal, form.height, form.level, form.weight],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateForm(form);
    setFieldErrors(validationErrors);
    setError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await generatePlanRequest(form);
      setResult(response);

      try {
        const persistedPlan = await persistGeneratedPlanRequest(form);
        setResult(persistedPlan);
      } catch {
        // Si guardar falla, mantenemos el plan generado por IA para no romper UX.
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Ha ocurrido un error inesperado.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Plan Forge"
        title="GeneratePlan // Neural Forge"
        description="Configura tu perfil biomecánico y activa una generación táctica de entrenamiento y nutrición con estética sci-fi, validación visual y feedback inmersivo." 
        actions={
          <div className="rounded-2xl border border-cyan-300/18 bg-cyan-400/[0.05] px-4 py-3 text-sm text-cyan-100 shadow-[0_0_20px_rgba(91,240,255,0.06)]">
            {isGenerating ? 'Generando plan…' : 'Listo para crear tu siguiente plan'}
          </div>
        }
      />

      {backendHealth.status === 'offline' ? (
        <div className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
          En este momento no se pudo actualizar tu plan. Reintenta en unos instantes.
        </div>
      ) : null}

      {backendHealth.status === 'online' && backendHealth.demoMode ? (
        <div className="rounded-2xl border border-yellow-300/18 bg-yellow-300/8 px-4 py-3 text-sm text-yellow-100 shadow-[0_0_18px_rgba(250,255,0,0.08)]">
          Tus cambios se aplican normalmente y puedes seguir personalizando tu plan.
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((block) => (
          <article key={block.label} className="rounded-3xl border border-cyan-300/12 bg-[#0b1224]/78 p-5 shadow-[0_0_22px_rgba(91,240,255,0.04)]">
            <p className="text-sm text-slate-400">{block.label}</p>
            <p className="font-display mt-4 text-lg font-semibold text-white">{block.value}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-cyan-300/14 bg-[#091221]/80 p-6 shadow-[0_0_30px_rgba(91,240,255,0.05)]">
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-cyan-100">Peso</span>
                <input
                  type="number"
                  min="30"
                  max="300"
                  step="0.1"
                  value={form.weight}
                  onChange={(event) => setField('weight', event.target.value)}
                  placeholder="Ej. 78.5"
                  className={inputClassName}
                />
                {fieldErrors.weight ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.weight}</p> : null}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-cyan-100">Altura</span>
                <input
                  type="number"
                  min="120"
                  max="230"
                  step="1"
                  value={form.height}
                  onChange={(event) => setField('height', event.target.value)}
                  placeholder="Ej. 175"
                  className={inputClassName}
                />
                {fieldErrors.height ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.height}</p> : null}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-cyan-100">Edad</span>
                <input
                  type="number"
                  min="14"
                  max="100"
                  step="1"
                  value={form.age}
                  onChange={(event) => setField('age', event.target.value)}
                  placeholder="Ej. 29"
                  className={inputClassName}
                />
                {fieldErrors.age ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.age}</p> : null}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-cyan-100">Objetivo</span>
                <select
                  value={form.goal}
                  onChange={(event) => setField('goal', event.target.value as FitnessGoal)}
                  className={inputClassName}
                >
                  {goalOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.goal ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.goal}</p> : null}
              </label>
            </div>

            <label className="block md:max-w-sm">
              <span className="text-sm font-medium text-cyan-100">Nivel</span>
              <select
                value={form.level}
                onChange={(event) => setField('level', event.target.value as FitnessLevel)}
                className={inputClassName}
              >
                {levelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.level ? <p className="mt-2 text-sm text-rose-300">{fieldErrors.level}</p> : null}
            </label>

            {apiError ? (
              <div className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
                {apiError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isGenerating || backendHealth.status === 'offline'}
              className="jp-glitch-button inline-flex min-h-12 items-center justify-center rounded-2xl border border-fuchsia-400/24 bg-fuchsia-500/10 px-5 py-3 text-sm font-semibold text-fuchsia-100 transition hover:-translate-y-0.5 hover:bg-fuchsia-500/16 hover:shadow-[0_0_20px_rgba(217,70,239,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="jp-glitch-button__glitch" aria-hidden="true" />
              <span className="jp-glitch-button__label">{isGenerating ? 'Generando plan…' : 'Generar Plan'}</span>
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-fuchsia-400/14 bg-[#100b1d]/78 p-6 shadow-[0_0_30px_rgba(217,70,239,0.05)]">
          <h3 className="font-display text-xl font-semibold text-white">Estado de generación</h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            El sistema valida tus datos y construye un plan adaptado a tu perfil.
          </p>

          <div className="mt-6 rounded-3xl border border-fuchsia-400/12 bg-[#160f24] p-5">
            {isGenerating ? (
              <div className="space-y-3">
                <div className="h-4 w-40 animate-pulse rounded-full bg-cyan-300/12" />
                <div className="h-4 w-full animate-pulse rounded-full bg-fuchsia-400/12" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-cyan-300/12" />
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-400">Plan generado</p>
                  <h4 className="font-display mt-1 text-lg font-semibold text-white">{result.planName ?? 'Plan personalizado'}</h4>
                </div>

                <p className="text-sm leading-6 text-slate-200">
                  {result.summary ?? 'Tu plan fue generado correctamente y está listo para usar.'}
                </p>

                {result.recommendations?.length ? (
                  <ul className="space-y-2 text-sm text-slate-200">
                    {result.recommendations.map((item) => (
                      <li key={item} className="rounded-2xl border border-cyan-300/10 bg-cyan-400/[0.04] px-4 py-3">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-400">Aún no se ha generado ningún plan.</p>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Completa los campos del formulario y pulsa <strong>Generar Plan</strong> para iniciar la solicitud.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="grid gap-6 xl:grid-cols-2">
        <PlanCard
          title="Rutina semanal"
          eyebrow="Training plan"
          items={result?.weeklyRoutine ?? []}
          emptyMessage="Tu rutina semanal aparecerá aquí cuando completes la generación del plan."
        />

        <PlanCard
          title="Dieta"
          eyebrow="Nutrition plan"
          items={result?.diet ?? []}
          emptyMessage="Tu bloque nutricional aparecerá aquí cuando el plan esté listo."
        />
      </section>
    </div>
  );
};
