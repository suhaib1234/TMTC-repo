import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env';

let memoryServer: MongoMemoryServer | null = null;

/**
 * Connects to MongoDB using Mongoose.
 * This is kept in a separate module to keep `server.ts` slim and testable.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  if (env.useInMemoryMongo) {
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri('tmtc');
    return mongoose.connect(uri);
  }

  return mongoose.connect(env.mongoUri);
}

/**
 * For graceful shutdown in tests or dev.
 */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}


