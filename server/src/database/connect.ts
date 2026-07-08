import mongoose from 'mongoose';
import { env } from '../config/env.js';

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn('[database] MONGODB_URI is not set; skipping MongoDB connection');
    return;
  }

  await mongoose.connect(env.mongoUri);
  console.log('[database] MongoDB connected');
}
