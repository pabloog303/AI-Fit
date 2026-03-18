import { create } from 'zustand';
import type { ChatMessage } from '../services/chatService';
import type { GeneratePlanApiResponse } from '../services/generatePlanService';
import type { UserProfileApiResponse } from '../services/userProfileService';

type UserProfile = {
  name: string;
  goal: string;
  level: string;
  weight: string;
  height: string;
  age: string;
};

export type BackendStatus = 'idle' | 'checking' | 'online' | 'offline';

export type BackendHealth = {
  status: BackendStatus;
  demoMode: boolean;
  database: 'connected' | 'disconnected' | 'unknown';
  message: string | null;
};

export type FitnessGoal = 'lose-fat' | 'build-muscle' | 'maintenance' | 'performance';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';

export type OnboardingObjective = 'lose-fat' | 'build-muscle' | 'recomposition' | 'performance' | 'healthy-habits';
export type TrainingPreference = 'push-pull-legs' | 'upper-lower' | 'full-body' | 'hybrid';

export type OnboardingSurvey = {
  completed: boolean;
  name: string;
  ageRange: '18-25' | '26-35' | '36-45' | '46+';
  weight: string;
  height: string;
  age: string;
  objective: OnboardingObjective;
  level: FitnessLevel;
  trainingDays: '3' | '4' | '5' | '6+';
  preference: TrainingPreference;
};

export type GeneratePlanFormValues = {
  weight: string;
  height: string;
  age: string;
  goal: FitnessGoal;
  level: FitnessLevel;
  trainingDays: OnboardingSurvey['trainingDays'];
};

type UIState = {
  sidebarOpen: boolean;
  activeTab: 'home' | 'dashboard' | 'generate-plan' | 'progress';
  user: UserProfile;
  onboarding: OnboardingSurvey;
  chatMessages: ChatMessage[];
  chatError: string | null;
  isChatLoading: boolean;
  generatePlanForm: GeneratePlanFormValues;
  generatePlanResult: GeneratePlanApiResponse | null;
  generatePlanError: string | null;
  isGeneratingPlan: boolean;
  isFetchingCurrentPlan: boolean;
  currentPlanError: string | null;
  backendHealth: BackendHealth;
  toggleSidebar: () => void;
  setSidebarOpen: (value: boolean) => void;
  setActiveTab: (tab: UIState['activeTab']) => void;
  setOnboardingField: <K extends keyof OnboardingSurvey>(field: K, value: OnboardingSurvey[K]) => void;
  completeOnboarding: () => void;
  updateProfileFromOnboarding: () => void;
  hydrateProfileFromServer: (profile: UserProfileApiResponse) => void;
  setChatMessages: (messages: ChatMessage[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  setChatLoading: (value: boolean) => void;
  setChatError: (value: string | null) => void;
  setGeneratePlanField: <K extends keyof GeneratePlanFormValues>(field: K, value: GeneratePlanFormValues[K]) => void;
  setGeneratePlanLoading: (value: boolean) => void;
  setGeneratePlanError: (value: string | null) => void;
  setGeneratePlanResult: (value: GeneratePlanApiResponse | null) => void;
  setCurrentPlanLoading: (value: boolean) => void;
  setCurrentPlanError: (value: string | null) => void;
  setBackendHealth: (value: Partial<BackendHealth>) => void;
};

const LOCAL_STORAGE_KEY = 'ai-fitness-onboarding-v1';

const defaultOnboardingSurvey: OnboardingSurvey = {
  completed: false,
  name: '',
  ageRange: '26-35',
  weight: '',
  height: '',
  age: '',
  objective: 'lose-fat',
  level: 'intermediate',
  trainingDays: '4',
  preference: 'push-pull-legs',
};

const loadStoredOnboarding = (): OnboardingSurvey => {
  if (typeof window === 'undefined') {
    return defaultOnboardingSurvey;
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);

    if (!raw) {
      return defaultOnboardingSurvey;
    }

    const parsed = JSON.parse(raw) as Partial<OnboardingSurvey>;

    return {
      ...defaultOnboardingSurvey,
      ...parsed,
      completed: Boolean(parsed.completed),
    };
  } catch {
    return defaultOnboardingSurvey;
  }
};

const persistOnboarding = (survey: OnboardingSurvey) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(survey));
};

const initialOnboarding = loadStoredOnboarding();

const objectiveLabels: Record<OnboardingObjective, string> = {
  'lose-fat': 'Pérdida de grasa',
  'build-muscle': 'Ganancia muscular',
  recomposition: 'Recomposición corporal',
  performance: 'Mejorar rendimiento',
  'healthy-habits': 'Hábitos saludables',
};

const levelLabels: Record<FitnessLevel, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  activeTab: 'home',
  user: {
    name: initialOnboarding.name || 'Alex Mercer',
    goal: objectiveLabels[initialOnboarding.objective],
    level: levelLabels[initialOnboarding.level],
    weight: initialOnboarding.weight,
    height: initialOnboarding.height,
    age: initialOnboarding.age,
  },
  onboarding: initialOnboarding,
  chatMessages: [],
  chatError: null,
  isChatLoading: false,
  generatePlanForm: {
    weight: '',
    height: '',
    age: '',
    goal: 'lose-fat',
    level: 'intermediate',
    trainingDays: '4',
  },
  generatePlanResult: null,
  generatePlanError: null,
  isGeneratingPlan: false,
  isFetchingCurrentPlan: false,
  currentPlanError: null,
  backendHealth: {
    status: 'idle',
    demoMode: false,
    database: 'unknown',
    message: null,
  },
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setOnboardingField: (field, value) =>
    set((state) => {
      const nextOnboarding = {
        ...state.onboarding,
        [field]: value,
      };

      persistOnboarding(nextOnboarding);

      return {
        onboarding: nextOnboarding,
      };
    }),
  completeOnboarding: () =>
    set((state) => {
      const nextOnboarding = {
        ...state.onboarding,
        completed: true,
      };

      persistOnboarding(nextOnboarding);

      return {
        onboarding: nextOnboarding,
        user: {
          name: nextOnboarding.name || 'Usuario Fit',
          goal: objectiveLabels[nextOnboarding.objective],
          level: levelLabels[nextOnboarding.level],
          weight: nextOnboarding.weight,
          height: nextOnboarding.height,
          age: nextOnboarding.age,
        },
        generatePlanForm: {
          ...state.generatePlanForm,
          weight: nextOnboarding.weight,
          height: nextOnboarding.height,
          age: nextOnboarding.age,
          goal:
            nextOnboarding.objective === 'build-muscle'
              ? 'build-muscle'
              : nextOnboarding.objective === 'performance'
                ? 'performance'
                : nextOnboarding.objective === 'healthy-habits'
                  ? 'maintenance'
                  : 'lose-fat',
          level: nextOnboarding.level,
          trainingDays: nextOnboarding.trainingDays,
        },
      };
    }),
  updateProfileFromOnboarding: () =>
    set((state) => {
      const nextOnboarding = {
        ...state.onboarding,
      };

      persistOnboarding(nextOnboarding);

      return {
        onboarding: nextOnboarding,
        user: {
          name: nextOnboarding.name || 'Usuario Fit',
          goal: objectiveLabels[nextOnboarding.objective],
          level: levelLabels[nextOnboarding.level],
          weight: nextOnboarding.weight,
          height: nextOnboarding.height,
          age: nextOnboarding.age,
        },
        generatePlanForm: {
          ...state.generatePlanForm,
          weight: nextOnboarding.weight,
          height: nextOnboarding.height,
          age: nextOnboarding.age,
          goal:
            nextOnboarding.objective === 'build-muscle'
              ? 'build-muscle'
              : nextOnboarding.objective === 'performance'
                ? 'performance'
                : nextOnboarding.objective === 'healthy-habits'
                  ? 'maintenance'
                  : 'lose-fat',
          level: nextOnboarding.level,
          trainingDays: nextOnboarding.trainingDays,
        },
      };
    }),
  hydrateProfileFromServer: (profile) =>
    set((state) => ({
      onboarding: {
        ...state.onboarding,
        completed: true,
        name: profile.name,
        objective: profile.objective,
        level: profile.level,
        weight: String(profile.weight),
        height: String(profile.height),
        age: String(profile.age),
        trainingDays: profile.trainingDays,
        preference: profile.preference,
      },
      user: {
        name: profile.name,
        goal: objectiveLabels[profile.objective],
        level: levelLabels[profile.level],
        weight: String(profile.weight),
        height: String(profile.height),
        age: String(profile.age),
      },
      generatePlanForm: {
        ...state.generatePlanForm,
        weight: String(profile.weight),
        height: String(profile.height),
        age: String(profile.age),
        goal:
          profile.objective === 'build-muscle'
            ? 'build-muscle'
            : profile.objective === 'performance'
              ? 'performance'
              : profile.objective === 'healthy-habits'
                ? 'maintenance'
                : 'lose-fat',
        level: profile.level,
        trainingDays: profile.trainingDays,
      },
    })),
  setChatMessages: (messages) => set({ chatMessages: messages }),
  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [...state.chatMessages, message],
    })),
  setChatLoading: (value) => set({ isChatLoading: value }),
  setChatError: (value) => set({ chatError: value }),
  setGeneratePlanField: (field, value) =>
    set((state) => ({
      generatePlanForm: {
        ...state.generatePlanForm,
        [field]: value,
      },
    })),
  setGeneratePlanLoading: (value) => set({ isGeneratingPlan: value }),
  setGeneratePlanError: (value) => set({ generatePlanError: value }),
  setGeneratePlanResult: (value) => set({ generatePlanResult: value }),
  setCurrentPlanLoading: (value) => set({ isFetchingCurrentPlan: value }),
  setCurrentPlanError: (value) => set({ currentPlanError: value }),
  setBackendHealth: (value) =>
    set((state) => ({
      backendHealth: {
        ...state.backendHealth,
        ...value,
      },
    })),
}));
