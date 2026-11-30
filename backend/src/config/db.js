import mongoose from 'mongoose';
import { env } from './env.js';

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export async function connectDB() {
  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
}

export function getDatabaseState() {
  return DB_STATES[mongoose.connection.readyState] ?? 'unknown';
}
