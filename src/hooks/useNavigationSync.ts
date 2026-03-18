import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';

const pathToTab = {
  '/': 'home',
  '/dashboard': 'dashboard',
  '/generate-plan': 'generate-plan',
  '/progress': 'progress',
} as const;

export const useNavigationSync = () => {
  const location = useLocation();
  const setActiveTab = useUIStore((state) => state.setActiveTab);

  useEffect(() => {
    const tab = pathToTab[location.pathname as keyof typeof pathToTab] ?? 'home';
    setActiveTab(tab);
  }, [location.pathname, setActiveTab]);
};
