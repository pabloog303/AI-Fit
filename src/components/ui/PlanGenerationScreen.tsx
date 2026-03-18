type PlanGenerationScreenProps = {
  active: boolean;
};

const generationLines = [
  'ANALIZANDO OBJETIVO Y BIOMETRÍA',
  'CALCULANDO VOLUMEN ESTRUCTURAL',
  'ADAPTANDO RUTINA A DISPONIBILIDAD SEMANAL',
  'SINCRONIZANDO NUTRICIÓN Y RECUPERACIÓN',
];

export const PlanGenerationScreen = ({ active }: PlanGenerationScreenProps) => {
  return (
    <div
      className={[
        'jp-boot-screen fixed inset-0 z-[60] flex items-center justify-center px-6 transition-all duration-500',
        active ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
      aria-hidden={!active}
    >
      <div className="jp-boot-panel w-full max-w-3xl rounded-[32px] border border-fuchsia-400/18 bg-[#050914]/92 p-8 shadow-[0_0_0_1px_rgba(217,70,239,0.07),0_0_60px_rgba(91,240,255,0.08)] backdrop-blur-2xl">
        <p className="text-xs uppercase tracking-[0.5em] text-fuchsia-200/80">PLAN GENERATION</p>
        <h1 className="font-display mt-4 text-3xl text-white sm:text-5xl">CRAFTING YOUR FITNESS SYSTEM</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Estamos construyendo una rutina ajustada a tu objetivo, nivel y número de días disponibles para entrenar.
        </p>

        <div className="mt-6 h-2 overflow-hidden rounded-full border border-cyan-300/14 bg-cyan-400/[0.04]">
          <div className="jp-boot-progress h-full w-full origin-left bg-[linear-gradient(90deg,#00f0ff_0%,#7a00ff_55%,#ff007a_100%)]" />
        </div>

        <div className="mt-6 grid gap-3 text-sm text-slate-300">
          {generationLines.map((line) => (
            <div key={line} className="jp-boot-line flex items-center gap-3 rounded-2xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-fuchsia-300 shadow-[0_0_12px_rgba(217,70,239,0.7)]" />
              <span className="tracking-[0.24em]">{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};