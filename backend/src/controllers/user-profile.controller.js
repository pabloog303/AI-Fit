import { getLatestUserProfile, upsertUserProfile } from '../services/user-profile.service.js';

const validateUserProfilePayload = ({ name, objective, level, weight, height, age, trainingDays, preference }) => {
  if (!name || !objective || !level || !weight || !height || !age || !trainingDays || !preference) {
    const error = new Error('Todos los campos del perfil son obligatorios.');
    error.statusCode = 400;
    throw error;
  }
};

export const getUserProfileController = async (_req, res, next) => {
  try {
    const profile = await getLatestUserProfile();

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const upsertUserProfileController = async (req, res, next) => {
  try {
    validateUserProfilePayload(req.body);
    const profile = await upsertUserProfile(req.body);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};