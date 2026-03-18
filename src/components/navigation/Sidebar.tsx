import { NavLink } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';

const navItems = [
  { to: '/', label: 'Home', icon: '◈' },
  { to: '/dashboard', label: 'Dashboard', icon: '⬢' },
  { to: '/generate-plan', label: 'Generate Plan', icon: '✦' },
  { to: '/progress', label: 'Progress', icon: '◔' },
];

export const Sidebar = () => {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);
  const user = useUIStore((state) => state.user);

  return (
    <aside
      className={[
        'hidden border-r border-cyan-300/12 bg-[#050816]/92 p-4 backdrop-blur-xl transition-all duration-300 lg:flex lg:flex-col',
        sidebarOpen ? 'lg:w-[280px]' : 'lg:w-[96px]',
      ].join(' ')}
    >
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-cyan-300/18 bg-cyan-400/[0.05] p-3 shadow-[0_0_26px_rgba(91,240,255,0.08)]">
        <img
          src="/imagenes/Gemini_Generated_Image_o2mbzo2mbzo2mbzo.png"
          alt="Logo principal"
          className="h-12 w-12 rounded-2xl border border-fuchsia-400/25 object-cover shadow-[0_0_22px_rgba(217,70,239,0.14)]"
        />
        {sidebarOpen ? (
          <div>
            <p className="text-sm font-semibold text-white">NeonFin</p>
            <p className="text-xs text-cyan-100/65">Digital performance</p>
          </div>
        ) : null}
      </div>

      {sidebarOpen ? (
        <div className="mb-8 rounded-3xl border border-fuchsia-400/16 bg-fuchsia-500/8 p-4 shadow-[0_0_28px_rgba(217,70,239,0.08)]">
          <p className="text-xs uppercase tracking-[0.3em] text-fuchsia-200/80">Perfil</p>
          <h2 className="mt-3 text-lg font-semibold text-white">{user.level}</h2>
          <p className="mt-1 text-sm text-cyan-100/80">Objetivo: {user.goal}</p>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              [
                'group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                isActive
                  ? 'border border-cyan-300/30 bg-cyan-400/10 text-white shadow-[0_0_22px_rgba(91,240,255,0.08)]'
                  : 'border border-transparent text-slate-400 hover:border-fuchsia-400/15 hover:bg-fuchsia-500/[0.05] hover:text-white',
              ].join(' ')
            }
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-300/10 bg-[#0d1628] text-cyan-200 group-hover:text-fuchsia-200">
              {item.icon}
            </span>
            {sidebarOpen ? <span>{item.label}</span> : null}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 rounded-3xl border border-cyan-300/12 bg-cyan-400/[0.05] p-4 text-sm text-cyan-100/80">
        {sidebarOpen ? 'Train hard // Recover deeper // Upgrade the body stack.' : '⚡'}
      </div>
    </aside>
  );
};
