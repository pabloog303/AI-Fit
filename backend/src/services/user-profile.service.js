import { prisma } from '../lib/prisma.js';

const mapUserProfile = (profile) => ({
  id: profile.id,
  name: profile.name,
  objective: profile.objective,
  level: profile.level,
  weight: profile.weight,
  height: profile.height,
  age: profile.age,
  trainingDays: profile.trainingDays,
  preference: profile.preference,
  createdAt: profile.createdAt,
  updatedAt: profile.updatedAt,
});

export const getLatestUserProfile = async () => {
  const profile = await prisma.userProfile.findFirst({
    orderBy: {
      updatedAt: 'desc',
    },
  });

  return profile ? mapUserProfile(profile) : null;
};

export const upsertUserProfile = async (payload) => {
  const latestProfile = await prisma.userProfile.findFirst({
    orderBy: {
      updatedAt: 'desc',
    },
  });

  const input = {
    name: payload.name,
    objective: payload.objective,
    level: payload.level,
    weight: Number(payload.weight),
    height: Number(payload.height),
    age: Number(payload.age),
    trainingDays: payload.trainingDays,
    preference: payload.preference,
  };

  const profile = latestProfile
    ? await prisma.userProfile.update({
        where: {
          id: latestProfile.id,
        },
        data: input,
      })
    : await prisma.userProfile.create({
        data: input,
      });

  return mapUserProfile(profile);
};