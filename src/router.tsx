import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { OnboardingGate } from './components/onboarding/OnboardingGate';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const GeneratePlanPage = lazy(() => import('./pages/GeneratePlanPage').then((module) => ({ default: module.GeneratePlanPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((module) => ({ default: module.ProgressPage })));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage').then((module) => ({ default: module.OnboardingPage })));

const RouteLoader = () => (
  <div className="flex min-h-[40vh] items-center justify-center">
    <div className="rounded-3xl border border-cyan-300/14 bg-[#091221]/78 px-6 py-5 text-center shadow-[0_0_25px_rgba(91,240,255,0.06)]">
      <p className="text-xs uppercase tracking-[0.36em] text-cyan-300/80">Loading module</p>
      <p className="font-display mt-3 text-xl text-white">Neural interface syncing...</p>
    </div>
  </div>
);

const withSuspense = (element: React.ReactNode) => <Suspense fallback={<RouteLoader />}>{element}</Suspense>;

export const router = createBrowserRouter([
  {
    path: '/onboarding',
    element: withSuspense(<OnboardingPage />),
  },
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        element: <OnboardingGate />,
        children: [
          {
            index: true,
            element: withSuspense(<HomePage />),
          },
          {
            path: 'dashboard',
            element: withSuspense(<DashboardPage />),
          },
        ],
      },
      {
        path: 'generate-plan',
        element: withSuspense(<GeneratePlanPage />),
      },
      {
        path: 'progress',
        element: withSuspense(<ProgressPage />),
      },
    ],
  },
]);
