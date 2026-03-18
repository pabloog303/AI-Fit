import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';

export const OnboardingGate = () => {
  const completed = useUIStore((state) => state.onboarding.completed);
  const location = useLocation();

  if (!completed) {
    return <Navigate to="/onboarding" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};