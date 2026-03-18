import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useNavigationSync } from '../../hooks/useNavigationSync';
import { getBackendHealthRequest } from '../../services/generatePlanService';
import { useUIStore } from '../../store/uiStore';
import { Navbar } from '../navigation/Navbar';
import { Sidebar } from '../navigation/Sidebar';
import { BootScreen } from '../ui/BootScreen';

export const AppShell = () => {
  useNavigationSync();

  const location = useLocation();
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);
  const setBackendHealth = useUIStore((state) => state.setBackendHealth);
  const [bootActive, setBootActive] = useState(true);
  const [routeTransition, setRouteTransition] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkBackendHealth = async () => {
      if (isMounted) {
        setBackendHealth({ status: 'checking', message: null });
      }

      try {
        const backend = await getBackendHealthRequest();

        if (!isMounted) {
          return;
        }

        setBackendHealth({
          status: 'online',
          demoMode: backend.demoMode,
          database: backend.database,
          message: backend.message,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setBackendHealth({
          status: 'offline',
          demoMode: false,
          database: 'unknown',
          message: error instanceof Error ? error.message : 'No se pudo contactar con el backend.',
        });
      }
    };

    void checkBackendHealth();

    return () => {
      isMounted = false;
    };
  }, [setBackendHealth]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBootActive(false);
    }, 1800);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    setRouteTransition(true);

    const timer = window.setTimeout(() => {
      setRouteTransition(false);
    }, 420);

    return () => {
      window.clearTimeout(timer);
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-transparent text-white">
      <BootScreen active={bootActive} />

      <div className="jp-global-ambient" aria-hidden="true">
        <span className="jp-ambient-orb jp-ambient-orb--cyan" />
        <span className="jp-ambient-orb jp-ambient-orb--pink" />
        <span className="jp-ambient-orb jp-ambient-orb--violet" />
        <span className="jp-ambient-grid" />
      </div>

      <div className="flex min-h-screen bg-[radial-gradient(circle_at_top,rgba(91,240,255,0.14),transparent_18%),radial-gradient(circle_at_right,rgba(255,79,216,0.12),transparent_22%),linear-gradient(180deg,#040712_0%,#0a1020_54%,#050816_100%)]">
        <Sidebar />

        <div className="flex min-h-screen flex-1 flex-col">
          <Navbar />

          <main className="flex-1 px-4 pb-6 pt-4 sm:px-6 lg:px-8">
            <div
              className={[
                'jp-page-shell mx-auto min-h-[calc(100vh-7rem)] rounded-[28px] border border-cyan-300/15 bg-[#081120]/70 p-4 shadow-[0_0_0_1px_rgba(91,240,255,0.08),0_20px_80px_rgba(0,0,0,0.45),0_0_60px_rgba(91,240,255,0.06)] backdrop-blur-xl transition-all duration-300 sm:p-6',
                routeTransition ? 'jp-route-transition' : '',
                sidebarOpen ? 'max-w-7xl' : 'max-w-[88rem]',
              ].join(' ')}
            >
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
