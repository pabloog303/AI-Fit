import { generatePlanWithAI } from '../services/ai.service.js';

const validGoals = new Set(['lose-fat', 'build-muscle', 'maintenance', 'performance']);
const validLevels = new Set(['beginner', 'intermediate', 'advanced']);

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validTrainingDays = new Set(['3', '4', '5', '6+']);

const validateGeneratePlanPayload = ({ weight, height, age, goal, level, trainingDays }) => {
  const parsedWeight = Number(weight);
  const parsedHeight = Number(height);
  const parsedAge = Number(age);

  if ([weight, height, age, goal, level, trainingDays].some((value) => value === undefined || value === null || value === '')) {
    throw createHttpError('Todos los campos son obligatorios: weight, height, age, goal, level, trainingDays.', 400);
  }

  if (Number.isNaN(parsedWeight) || parsedWeight < 30 || parsedWeight > 300) {
    throw createHttpError('weight debe ser un número válido entre 30 y 300.', 400);
  }

  if (Number.isNaN(parsedHeight) || parsedHeight < 120 || parsedHeight > 230) {
    throw createHttpError('height debe ser un número válido entre 120 y 230.', 400);
  }

  if (Number.isNaN(parsedAge) || parsedAge < 14 || parsedAge > 100) {
    throw createHttpError('age debe ser un número válido entre 14 y 100.', 400);
  }

  if (!validGoals.has(goal)) {
    throw createHttpError('goal no es válido.', 400);
  }

  if (!validLevels.has(level)) {
    throw createHttpError('level no es válido.', 400);
  }

  if (!validTrainingDays.has(trainingDays)) {
    throw createHttpError('trainingDays no es válido.', 400);
  }

  return {
    weight: parsedWeight,
    height: parsedHeight,
    age: parsedAge,
    goal,
    level,
    trainingDays,
  };
};

export const generatePlanController = async (req, res, next) => {
  try {
    const validatedPayload = validateGeneratePlanPayload(req.body);
    const plan = await generatePlanWithAI(validatedPayload);

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};
