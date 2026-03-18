import { prisma } from '../lib/prisma.js';

const buildPlanPayload = ({ weight, height, age, goal, level }) => ({
  weight: Number(weight),
  height: Number(height),
  age: Number(age),
  goal,
  level,
  planName: `Plan ${goal} · ${level}`,
  summary: `Plan personalizado para ${goal} con nivel ${level}, orientado a resultados sostenibles y progresión realista.`,
  recommendations: [
    'Prioriza la técnica antes de aumentar carga.',
    'Mantén una media de 7-8 horas de sueño.',
    'Evalúa progreso semanalmente para ajustar volumen.',
  ],
  weeklyRoutine: [
    {
      title: 'Lunes · Upper Strength',
      subtitle: 'Pecho, espalda y hombro',
      details: ['Bench Press 4x6', 'Chest Supported Row 4x8', 'Overhead Press 3x10'],
    },
    {
      title: 'Miércoles · Lower Power',
      subtitle: 'Glúteo, femoral y core',
      details: ['Back Squat 4x5', 'Romanian Deadlift 4x8', 'Walking Lunges 3x12'],
    },
  ],
  diet: [
    {
      title: 'Desayuno',
      subtitle: '540 kcal · 38P / 52C / 18G',
      details: ['Avena con yogur griego', 'Huevos revueltos', 'Fruta fresca'],
    },
    {
      title: 'Cena',
      subtitle: '620 kcal · 44P / 40C / 22G',
      details: ['Salmón al horno', 'Patata asada', 'Verduras salteadas'],
    },
  ],
});

const mapPlanRecord = (plan) => ({
  _id: plan.id,
  userProfile: {
    weight: plan.weight,
    height: plan.height,
    age: plan.age,
    goal: plan.goal,
    level: plan.level,
  },
  planName: plan.planName,
  summary: plan.summary,
  recommendations: Array.isArray(plan.recommendations) ? plan.recommendations : [],
  weeklyRoutine: Array.isArray(plan.weeklyRoutine) ? plan.weeklyRoutine : [],
  diet: Array.isArray(plan.diet) ? plan.diet : [],
  createdAt: plan.createdAt,
  updatedAt: plan.updatedAt,
});

export const createPlan = async (payload) => {
  const planPayload = buildPlanPayload(payload);
  const plan = await prisma.plan.create({
    data: planPayload,
  });

  return mapPlanRecord(plan);
};

export const getAllPlans = async () => {
  const plans = await prisma.plan.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return plans.map(mapPlanRecord);
};

export const getPlanById = async (id) => {
  const plan = await prisma.plan.findUnique({
    where: {
      id,
    },
  });

  return plan ? mapPlanRecord(plan) : null;
};
