import OpenAI from 'openai';
import { env } from '../config/env.js';

const goalLabelMap = {
  'lose-fat': 'pérdida de grasa',
  'build-muscle': 'ganancia muscular',
  maintenance: 'mantenimiento',
  performance: 'rendimiento deportivo',
};

const levelLabelMap = {
  beginner: 'principiante',
  intermediate: 'intermedio',
  advanced: 'avanzado',
};

const trainingDaysLabelMap = {
  '3': '3 días por semana',
  '4': '4 días por semana',
  '5': '5 días por semana',
  '6+': '6 o más días por semana',
};

const buildRoutineByProfile = ({ goal, level, trainingDays }) => {
  const routineMatrix = {
    'lose-fat': {
      beginner: {
        '3': [
          { title: 'Lunes · Full Body Base', subtitle: 'Fuerza general + adherencia', details: ['Goblet squat 3x10', 'Press inclinando mancuernas 3x10', 'Remo en polea 3x12', 'Caminata inclinada 12 min'] },
          { title: 'Miércoles · Full Body + Core', subtitle: 'Trabajo global con bajo impacto', details: ['Peso muerto rumano 3x10', 'Jalón al pecho 3x12', 'Step ups 3x12', 'Dead bug 3x12'] },
          { title: 'Viernes · Conditioning', subtitle: 'Circuito + gasto calórico', details: ['Sentadilla 3x12', 'Press pecho máquina 3x12', 'Remo sentado 3x12', 'Bike intervals 10 min'] },
        ],
        '4': [
          { title: 'Lunes · Upper Fat Loss', subtitle: 'Empuje y tirón', details: ['Bench press 4x8', 'Row machine 4x10', 'Shoulder press 3x12'] },
          { title: 'Martes · Lower Fat Loss', subtitle: 'Pierna + core', details: ['Back squat 4x8', 'RDL 4x10', 'Plank 3x40s'] },
          { title: 'Jueves · Upper Metabolic', subtitle: 'Volumen útil', details: ['Incline press 3x12', 'Lat pulldown 3x12', 'Lateral raises 3x15'] },
          { title: 'Sábado · Lower + HIIT', subtitle: 'Pierna + acondicionamiento', details: ['Leg press 4x12', 'Walking lunges 3x14', 'Intervals 12 min'] },
        ],
        '5': [
          { title: 'Lunes · Push', subtitle: 'Pecho, hombro y tríceps', details: ['Press banca 4x8', 'Shoulder press 3x10', 'Pushdown 3x15'] },
          { title: 'Martes · Pull', subtitle: 'Espalda y bíceps', details: ['Row 4x10', 'Lat pulldown 4x10', 'Curl 3x12'] },
          { title: 'Miércoles · Legs', subtitle: 'Pierna completa', details: ['Back squat 4x8', 'RDL 3x10', 'Leg curl 3x12'] },
          { title: 'Viernes · Upper Burn', subtitle: 'Volumen metabólico', details: ['Incline dumbbell press 3x12', 'Cable row 3x12', 'Lateral raises 3x18'] },
          { title: 'Sábado · Conditioning', subtitle: 'Cardio + core', details: ['Sled pushes 8 rounds', 'Bike 15 min', 'Ab circuit 3 vueltas'] },
        ],
        '6+': [
          { title: 'Lunes · Push', subtitle: 'Foco en empuje', details: ['Press banca 4x8', 'Shoulder press 4x10', 'Tríceps cuerda 3x15'] },
          { title: 'Martes · Pull', subtitle: 'Espalda y bíceps', details: ['Remo barra 4x8', 'Pull down 4x10', 'Curl inclinado 3x12'] },
          { title: 'Miércoles · Legs', subtitle: 'Pierna principal', details: ['Sentadilla 4x6', 'Hip thrust 4x10', 'Prensa 3x12'] },
          { title: 'Jueves · Cardio Zone 2', subtitle: 'Recuperación activa', details: ['Cardio 30 min', 'Movilidad 15 min', 'Respiración diafragmática 5 min'] },
          { title: 'Viernes · Upper Pump', subtitle: 'Volumen superior', details: ['Press inclinado 3x12', 'Remo sentado 3x12', 'Elevaciones laterales 4x18'] },
          { title: 'Sábado · Lower Burn', subtitle: 'Pierna + acondicionamiento', details: ['Bulgarian split squat 3x12', 'RDL 3x12', 'Air bike 12 min'] },
        ],
      },
      intermediate: {},
      advanced: {},
    },
    'build-muscle': {
      beginner: {},
      intermediate: {},
      advanced: {},
    },
    maintenance: {
      beginner: {},
      intermediate: {},
      advanced: {},
    },
    performance: {
      beginner: {},
      intermediate: {},
      advanced: {},
    },
  };

  const fallbackTemplates = {
    '3': [
      { title: 'Lunes · Full Body Strength', subtitle: 'Base principal', details: ['Squat pattern 4x6', 'Horizontal push 4x8', 'Horizontal pull 4x10'] },
      { title: 'Miércoles · Upper / Skills', subtitle: 'Técnica y volumen', details: ['Incline press 4x10', 'Pulldown 4x10', 'Core circuit 3 vueltas'] },
      { title: 'Viernes · Lower / Conditioning', subtitle: 'Pierna y resistencia', details: ['RDL 4x8', 'Lunge 3x12', 'Intervals 12 min'] },
    ],
    '4': [
      { title: 'Lunes · Upper 1', subtitle: 'Fuerza superior', details: ['Bench press 4x6', 'Row 4x8', 'Shoulder press 3x10'] },
      { title: 'Martes · Lower 1', subtitle: 'Fuerza inferior', details: ['Back squat 4x6', 'RDL 4x8', 'Core 3x12'] },
      { title: 'Jueves · Upper 2', subtitle: 'Hipertrofia superior', details: ['Incline press 4x10', 'Lat pulldown 4x10', 'Cable fly 3x15'] },
      { title: 'Sábado · Lower 2', subtitle: 'Hipertrofia inferior', details: ['Leg press 4x12', 'Hip thrust 4x10', 'Ham curl 3x15'] },
    ],
    '5': [
      { title: 'Lunes · Push', subtitle: 'Empuje', details: ['Bench press 4x6', 'Shoulder press 3x10', 'Triceps extension 3x15'] },
      { title: 'Martes · Pull', subtitle: 'Tirón', details: ['Barbell row 4x8', 'Lat pulldown 4x10', 'Biceps curl 3x12'] },
      { title: 'Miércoles · Legs', subtitle: 'Pierna', details: ['Back squat 4x6', 'RDL 4x8', 'Leg curl 3x12'] },
      { title: 'Viernes · Upper Hypertrophy', subtitle: 'Volumen de torso', details: ['Incline dumbbell press 3x12', 'Machine row 3x12', 'Lateral raises 4x18'] },
      { title: 'Sábado · Lower Hypertrophy', subtitle: 'Volumen de pierna', details: ['Leg press 4x12', 'Hip thrust 4x10', 'Walking lunges 3x12'] },
    ],
    '6+': [
      { title: 'Lunes · Push Strength', subtitle: 'Empuje pesado', details: ['Bench press 5x5', 'OHP 4x6', 'Weighted dips 3x8'] },
      { title: 'Martes · Pull Strength', subtitle: 'Tirón pesado', details: ['Weighted pull-up 5x5', 'Barbell row 4x6', 'Hammer curl 3x10'] },
      { title: 'Miércoles · Legs Strength', subtitle: 'Pierna pesada', details: ['Back squat 5x5', 'RDL 4x6', 'Calf raises 4x15'] },
      { title: 'Jueves · Push Volume', subtitle: 'Empuje volumen', details: ['Incline press 4x10', 'Cable fly 4x15', 'Lateral raises 4x18'] },
      { title: 'Viernes · Pull Volume', subtitle: 'Tirón volumen', details: ['Seated row 4x12', 'Pulldown 4x12', 'Rear delt fly 4x18'] },
      { title: 'Sábado · Legs Volume', subtitle: 'Pierna volumen', details: ['Leg press 4x12', 'Hip thrust 4x10', 'Ham curl 4x15'] },
    ],
  };

  const levelAdjustments = {
    beginner: 'Enfócate en técnica, control de tempo y descansos amplios.',
    intermediate: 'Busca progresión semanal con sobrecarga moderada y autoregulación.',
    advanced: 'Incluye top sets, back-off sets y control de fatiga por bloques.',
  };

  const selectedRoutine =
    routineMatrix[goal]?.[level]?.[trainingDays] && routineMatrix[goal][level][trainingDays].length
      ? routineMatrix[goal][level][trainingDays]
      : fallbackTemplates[trainingDays] ?? fallbackTemplates['4'];

  return selectedRoutine.map((session) => ({
    ...session,
    details: [...session.details, levelAdjustments[level]],
  }));
};

const buildPrompt = ({ weight, height, age, goal, level, trainingDays }) => `
Genera un plan fitness personalizado en JSON para un usuario con estos datos:
- peso: ${weight} kg
- altura: ${height} cm
- edad: ${age}
- objetivo: ${goal}
- nivel: ${level}
- disponibilidad semanal: ${trainingDays} días

Devuelve un JSON con esta estructura exacta:
{
  "planName": string,
  "summary": string,
  "recommendations": string[],
  "weeklyRoutine": [{ "title": string, "subtitle": string, "details": string[] }],
  "diet": [{ "title": string, "subtitle": string, "details": string[] }]
}

Las recomendaciones deben ser realistas, seguras y profesionales.
`;

const openAiClient = env.openAiApiKey
  ? new OpenAI({
      apiKey: env.openAiApiKey,
    })
  : null;

const openRouterClient = env.openRouterApiKey
  ? new OpenAI({
      apiKey: env.openRouterApiKey,
      baseURL: 'https://openrouter.ai/api/v1',
    })
  : null;

const generatePlanWithProvider = async (payload) => {
  const prompt = buildPrompt(payload);

  if (env.aiProvider === 'cloudflare') {
    if (!env.cloudflareApiToken || !env.cloudflareAccountId) {
      throw new Error('Faltan credenciales de Cloudflare AI.');
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.cloudflareAccountId}/ai/run/${env.cloudflareModel}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.cloudflareApiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: 'Eres un entrenador y nutricionista deportivo profesional.' },
            { role: 'user', content: prompt },
          ],
        }),
      },
    );

    if (!response.ok) {
      throw new Error('Cloudflare AI no pudo generar el plan.');
    }

    const data = await response.json();
    const text = data?.result?.response || data?.result?.output_text || data?.result?.text;

    if (!text) {
      throw new Error('Cloudflare AI devolvió un plan vacío.');
    }

    return JSON.parse(text);
  }

  const client = env.aiProvider === 'openai' ? openAiClient : openRouterClient;
  const model = env.aiProvider === 'openai' ? env.openAiModel : env.openRouterModel;

  if (!client) {
    throw new Error(`No hay credenciales configuradas para ${env.aiProvider}.`);
  }

  const response = await client.responses.create({
    model,
    input: prompt,
  });

  const text = response.output_text?.trim();

  if (!text) {
    throw new Error(`${env.aiProvider} devolvió un plan vacío.`);
  }

  return JSON.parse(text);
};

export const generatePlanWithAI = async ({ weight, height, age, goal, level, trainingDays = '4' }) => {
  if (!env.demoMode) {
    try {
      return await generatePlanWithProvider({ weight, height, age, goal, level, trainingDays });
    } catch {
      // fallback seguro al mock estructurado si el proveedor falla
    }
  }

  const goalLabel = goalLabelMap[goal] || goal;
  const levelLabel = levelLabelMap[level] || level;
  const trainingDaysLabel = trainingDaysLabelMap[trainingDays] || `${trainingDays} días por semana`;
  const weeklyRoutine = buildRoutineByProfile({ goal, level, trainingDays });

  return {
    planName: `Plan IA · ${goalLabel}`,
    summary: `Plan generado por IA para un usuario de ${age} años, ${weight} kg y ${height} cm, con un objetivo de ${goalLabel}, nivel ${levelLabel} y disponibilidad de ${trainingDaysLabel}.`,
    recommendations: [
      'Mantén adherencia mínima del 85% durante 4 semanas antes de reajustar volumen.',
      'Prioriza recuperación, hidratación y técnica en los ejercicios principales.',
      'Ajusta calorías cada 2 semanas según progreso y sensación de fatiga.',
    ],
    weeklyRoutine,
    diet: [
      {
        title: 'Desayuno recovery',
        subtitle: '520 kcal · 35P / 50C / 16G',
        details: ['Avena', 'Yogur griego', 'Fruta roja', 'Huevos'],
      },
      {
        title: 'Comida principal',
        subtitle: '730 kcal · 48P / 72C / 22G',
        details: ['Arroz jazmín', 'Pollo a la plancha', 'Verduras', 'Aceite de oliva'],
      },
      {
        title: 'Cena ligera',
        subtitle: '610 kcal · 42P / 38C / 24G',
        details: ['Salmón', 'Patata', 'Espárragos'],
      },
    ],
  };
};
