import { createPlan, getAllPlans, getPlanById } from '../services/plan.service.js';

const validatePlanRequest = ({ weight, height, age, goal, level }) => {
  if (!weight || !height || !age || !goal || !level) {
    const error = new Error('All fields are required: weight, height, age, goal, level.');
    error.statusCode = 400;
    throw error;
  }
};

export const createPlanController = async (req, res, next) => {
  try {
    validatePlanRequest(req.body);
    const plan = await createPlan(req.body);

    res.status(201).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlansController = async (_req, res, next) => {
  try {
    const plans = await getAllPlans();

    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlanByIdController = async (req, res, next) => {
  try {
    const plan = await getPlanById(req.params.id);

    if (!plan) {
      const error = new Error('Plan not found.');
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};
