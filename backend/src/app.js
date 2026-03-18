import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';
import chatRoutes from './routes/chat.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import generatePlanRoutes from './routes/generatePlan.routes.js';
import planRoutes from './routes/plan.routes.js';
import userProfileRoutes from './routes/user-profile.routes.js';

export const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  let database = 'connected';

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = 'disconnected';
  }

  res.status(200).json({
    success: true,
    message: 'Backend is running',
    environment: env.nodeEnv,
    database,
    demoMode: env.demoMode,
    aiProvider: env.aiProvider,
  });
});

app.use('/api/chat', chatRoutes);
app.use('/api/generate-plan', generatePlanRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/user-profile', userProfileRoutes);

app.use(errorHandler);
