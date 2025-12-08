import { createClient } from 'redis';
import { env } from './env';

/**
 * Shared Redis client instance used for caching.
 * The client is lazy-initialised to simplify testing.
 */
export const redisClient = createClient({
  url: env.redisUrl
});

redisClient.on('error', (err) => {
  // Log but do not crash the process; the API should still function without cache.
  console.error('Redis Client Error', err);
});

export async function connectRedis(): Promise<void> {
  if (!redisClient.isOpen) {
    try {
      await redisClient.connect();
    } catch (error) {
      // If Redis is unavailable, continue without cache instead of failing the whole app.
      console.warn('Redis connection failed, continuing without cache', error);
    }
  }
}


