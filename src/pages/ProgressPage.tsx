import { ProgressChartCard, type ProgressPoint } from '../components/ui/ProgressChartCard';
import { SectionHeader } from '../components/ui/SectionHeader';

const metrics = [
  { label: 'Peso', value: '78.4 kg', delta: '-1.8 kg' },
  { label: 'Body fat', value: '14.9%', delta: '-1.2%' },
  { label: 'Fuerza media', value: '+7.4%', delta: 'vs. mes anterior' },
  { label: 'Adherencia', value: '91%', delta: '+6%' },
];

const weightProgressData: ProgressPoint[] = [
  { week: 'Sem 1', weight: 80.8 },
  { week: 'Sem 2', weight: 80.1 },
  { week: 'Sem 3', weight: 79.6 },
  { week: 'Sem 4', weight: 79.2 },
  { week: 'Sem 5', weight: 78.9 },
  { week: 'Sem 6', weight: 78.4 },
];

const highlights = [
  {
    title: 'Tendencia estable',
    description: 'La gráfica muestra una bajada progresiva y controlada del peso, compatible con una pérdida sostenible.',
  },
  {
    title: 'Recuperación consistente',
    description: 'Se mantiene buen equilibrio entre carga e intensidad, reduciendo el riesgo de fatiga acumulada.',
  },
  {
    title: 'Adherencia alta',
    description: 'La constancia semanal sigue siendo el principal predictor de resultados y evolución positiva.',
  },
];

export const ProgressPage = () => {
  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Biomech Tracking"
        title="Progress // Signal Feed"
        description="Monitoriza señales físicas con una visualización neon-holográfica, tendencias de peso, adherencia táctica y lecturas rápidas del rendimiento del sistema corporal."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-3xl border border-cyan-300/12 bg-[#0b1224]/78 p-5 shadow-[0_0_24px_rgba(91,240,255,0.04)]">
            <p className="text-sm text-slate-400">{metric.label}</p>
            <p className="font-display mt-4 text-3xl font-semibold text-white">{metric.value}</p>
            <p className="mt-2 text-sm text-cyan-200">{metric.delta}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <ProgressChartCard
          title="Evolución del peso"
          subtitle="Datos simulados de las últimas seis semanas con transición suave para mejorar legibilidad y feedback visual."
          data={weightProgressData}
        />

        <section className="rounded-[28px] border border-fuchsia-400/14 bg-[#100b1d]/78 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.24),0_0_28px_rgba(217,70,239,0.05)]">
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-300/80">Insights</p>
          <h3 className="font-display mt-3 text-2xl font-semibold text-white">Lectura del progreso</h3>

          <div className="mt-6 space-y-4">
            {highlights.map((item) => (
              <article
                key={item.title}
                className="rounded-3xl border border-fuchsia-400/12 bg-[#170f27] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-fuchsia-400/22 hover:bg-fuchsia-500/[0.05] hover:shadow-[0_0_22px_rgba(217,70,239,0.08)]"
              >
                <h4 className="text-lg font-medium text-white">{item.title}</h4>
                <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
