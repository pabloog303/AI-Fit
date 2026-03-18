import { useUIStore } from '../../store/uiStore';

export const Navbar = () => {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const user = useUIStore((state) => state.user);

  return (
    <header className="sticky top-0 z-20 border-b border-cyan-300/12 bg-[#050816]/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/5 text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-400/12 hover:shadow-[0_0_22px_rgba(91,240,255,0.12)]"
            aria-label="Alternar barra lateral"
          >
            <span className="text-lg">☰</span>
          </button>

          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-300/80">AI Fitness Planner // Neon Core</p>
            <h1 className="text-lg font-semibold text-white sm:text-xl">Panel cyberpunk de rendimiento</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-2 text-xs font-medium text-cyan-100 shadow-[0_0_18px_rgba(91,240,255,0.18)] sm:block">
            <span>Tu plan está listo para hoy</span>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/5 px-3 py-2 shadow-[0_0_20px_rgba(217,70,239,0.08)]">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-cyan-100/70">{user.goal}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-300/15 text-sm font-semibold text-cyan-100 shadow-[0_0_22px_rgba(91,240,255,0.16)]">
            AM
          </div>
          </div>
        </div>
      </div>
    </header>
  );
};
