type BootScreenProps = {
  active: boolean;
};

const bootLines = [
  'BOOTING NEURAL FITNESS OS',
  'SYNCING TRAINING MODULES',
  'CALIBRATING BIOMETRIC SIGNALS',
  'LINKING AI COACH INTERFACE',
];

export const BootScreen = ({ active }: BootScreenProps) => {
  return (
    <div
      className={[
        'jp-boot-screen fixed inset-0 z-50 flex items-center justify-center px-6 transition-all duration-700',
        active ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
      aria-hidden={!active}
    >
      <div className="jp-boot-panel w-full max-w-2xl rounded-[32px] border border-cyan-300/18 bg-[#050914]/88 p-8 shadow-[0_0_0_1px_rgba(91,240,255,0.07),0_0_60px_rgba(91,240,255,0.08)] backdrop-blur-2xl">
        <p className="text-xs uppercase tracking-[0.5em] text-cyan-300/80">SYSTEM BOOT</p>
        <h1 className="font-display mt-4 text-3xl text-white sm:text-5xl">FITOS // CYBER INIT</h1>

        <div className="mt-6 h-2 overflow-hidden rounded-full border border-cyan-300/14 bg-cyan-400/[0.04]">
          <div className="jp-boot-progress h-full w-full origin-left bg-[linear-gradient(90deg,#00f0ff_0%,#7a00ff_55%,#ff007a_100%)]" />
        </div>

        <div className="mt-6 grid gap-3 text-sm text-slate-300">
          {bootLines.map((line) => (
            <div key={line} className="jp-boot-line flex items-center gap-3 rounded-2xl border border-white/6 bg-white/[0.02] px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.7)]" />
              <span className="tracking-[0.24em]">{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};