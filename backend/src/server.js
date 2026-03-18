import { env } from './config/env.js';
import { app } from './app.js';
import { prisma } from './lib/prisma.js';

const startServer = async () => {
  console.log(`🚀 Starting backend in ${env.nodeEnv} mode...`);
  console.log(`🗄️ Using Prisma with database ${env.databaseUrl}`);

  await prisma.$connect();
  console.log('✅ Prisma connected');

  app.listen(env.port, () => {
    console.log(`🚀 Backend listening on http://localhost:${env.port}`);
  });
};

startServer();
