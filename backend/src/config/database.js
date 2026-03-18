import mongoose from 'mongoose';
import { env } from './env.js';

let databaseConnected = false;

export const isDatabaseConnected = () => databaseConnected;

export const connectDatabase = async () => {
  if (env.demoMode) {
    databaseConnected = false;
    console.warn('⚠️ DEMO_MODE activo: se omite la conexión a MongoDB y se usará almacenamiento en memoria.');
    return;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    databaseConnected = true;
    console.log('✅ MongoDB connected');
  } catch (error) {
    databaseConnected = false;
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};
