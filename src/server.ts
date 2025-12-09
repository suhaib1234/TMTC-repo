import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, redisClient } from './config/redisClient';

/**
 * Entry point for the API with graceful shutdown.
 */
async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();

    const app = createApp();
    const httpServer = createServer(app);

    const server = httpServer.listen(env.port, () => {
      console.info(`Server running on port ${env.port}`);
      console.info(`Environment: ${env.nodeEnv}`);
    });

    const gracefulShutdown = async (signal: string) => {
      console.info(`${signal} received, shutting down gracefully...`);
      server.close(async () => {
        try {
          await disconnectDatabase();
          console.info('Database disconnected');
        } catch (error) {
          console.error('Error disconnecting database', error);
        }

        try {
          if (redisClient.isOpen) {
            await redisClient.quit();
            console.info('Redis disconnected');
          }
        } catch (error) {
          console.error('Error disconnecting Redis', error);
        }

        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('unhandledRejection', (reason) => {
      console.error('Unhandled Rejection:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });
    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });
  } catch (error) {
    console.error('Failed to bootstrap application', error);
    process.exit(1);
  }
}

void bootstrap();


