import type { GeneratePlanFormValues } from '../store/uiStore';

export type BackendHealthResponse = {
  success: boolean;
  message: string;
  environment: string;
  database: 'connected' | 'disconnected';
  demoMode: boolean;
};

export type PlanCardItem = {
  title: string;
  subtitle?: string;
  details?: string[];
};

export type GeneratePlanApiResponse = {
  _id?: string;
  planName?: string;
  summary?: string;
  recommendations?: string[];
  weeklyRoutine?: PlanCardItem[];
  diet?: PlanCardItem[];
};

type GeneratePlanHttpResponse = {
  success: boolean;
  data: GeneratePlanApiResponse;
  message?: string;
};

type PlansHttpResponse = {
  success: boolean;
  data: GeneratePlanApiResponse[];
  message?: string;
};

export const generatePlanRequest = async (
  payload: GeneratePlanFormValues,
): Promise<GeneratePlanApiResponse> => {
  const response = await fetch('/api/generate-plan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'No se pudo generar el plan en este momento.';

    try {
      const errorData = (await response.json()) as { message?: string };
      if (errorData.message) {
        message = errorData.message;
      }
    } catch {
      // fallback al mensaje por defecto
    }

    throw new Error(message);
  }

  const result = (await response.json()) as GeneratePlanHttpResponse;
  return result.data;
};

export const getLatestPlanRequest = async (): Promise<GeneratePlanApiResponse | null> => {
  const response = await fetch('/api/plans');

  if (!response.ok) {
    let message = 'No se pudo obtener el plan actual.';

    try {
      const errorData = (await response.json()) as { message?: string };
      if (errorData.message) {
        message = errorData.message;
      }
    } catch {
      // fallback al mensaje por defecto
    }

    throw new Error(message);
  }

  const result = (await response.json()) as PlansHttpResponse;
  return result.data[0] ?? null;
};

export const persistGeneratedPlanRequest = async (
  payload: GeneratePlanFormValues,
): Promise<GeneratePlanApiResponse> => {
  const response = await fetch('/api/plans', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = 'No se pudo guardar el plan generado.';

    try {
      const errorData = (await response.json()) as { message?: string };
      if (errorData.message) {
        message = errorData.message;
      }
    } catch {
      // fallback al mensaje por defecto
    }

    throw new Error(message);
  }

  const result = (await response.json()) as GeneratePlanHttpResponse;
  return result.data;
};

export const getBackendHealthRequest = async (): Promise<BackendHealthResponse> => {
  const response = await fetch('/api/health');

  if (!response.ok) {
    throw new Error('No se pudo verificar el estado del backend.');
  }

  return (await response.json()) as BackendHealthResponse;
};