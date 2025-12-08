import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redisClient';

/**
 * Entry point for the API.
 * Responsible only for wiring infrastructure and starting the HTTP server.
 */
async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();

    const app = createApp();
    const httpServer = createServer(app);

    httpServer.listen(env.port, () => {
      console.info(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to bootstrap application', error);
    process.exit(1);
  }
}

void bootstrap();


