import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { authRouter } from './routes/authRoutes';
import { itineraryRouter } from './routes/itineraryRoutes';
import { errorHandler } from './middleware/errorHandler';
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './docs/openapi.json';

/**
 * Creates and configures the Express application.
 * This function is pure and easily testable.
 */
export function createApp(): express.Express {
  const app = express();

  // Global middlewares
  app.use(helmet());
  app.use(
    cors({
      origin: '*'
    })
  );
  app.use(express.json());
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

  // Basic rate limiting (bonus feature)
  const limiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax
  });
  app.use(limiter);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // API routes
  app.use('/api/auth', authRouter);
  app.use('/api/itineraries', itineraryRouter);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  // Centralised error handler
  app.use(errorHandler);

  return app;
}


