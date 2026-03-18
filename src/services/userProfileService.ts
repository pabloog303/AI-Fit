import type { FitnessLevel, OnboardingObjective, OnboardingSurvey, TrainingPreference } from '../store/uiStore';

export type UserProfileApiResponse = {
  id: string;
  name: string;
  objective: OnboardingObjective;
  level: FitnessLevel;
  weight: number;
  height: number;
  age: number;
  trainingDays: OnboardingSurvey['trainingDays'];
  preference: TrainingPreference;
  createdAt: string;
  updatedAt: string;
};

type UserProfileHttpResponse = {
  success: boolean;
  data: UserProfileApiResponse | null;
};

export const getUserProfileRequest = async (): Promise<UserProfileApiResponse | null> => {
  const response = await fetch('/api/user-profile');

  if (!response.ok) {
    throw new Error('No se pudo cargar el perfil del usuario.');
  }

  const result = (await response.json()) as UserProfileHttpResponse;
  return result.data;
};

export const saveUserProfileRequest = async (payload: OnboardingSurvey): Promise<UserProfileApiResponse> => {
  const response = await fetch('/api/user-profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: payload.name,
      objective: payload.objective,
      level: payload.level,
      weight: payload.weight,
      height: payload.height,
      age: payload.age,
      trainingDays: payload.trainingDays,
      preference: payload.preference,
    }),
  });

  if (!response.ok) {
    throw new Error('No se pudo guardar el perfil del usuario.');
  }

  const result = (await response.json()) as UserProfileHttpResponse;

  if (!result.data) {
    throw new Error('El backend no devolvió el perfil guardado.');
  }

  return result.data;
};