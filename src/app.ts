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

  // Security & parsing
  app.use(helmet());
  app.use(
    cors({
      origin:
        env.nodeEnv === 'production'
          ? env.allowedOrigins
          : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use(limiter);

  // Health check with dependency status
  app.get('/health', async (_req, res) => {
    const mongoose = await import('mongoose');
    const { redisClient } = await import('./config/redisClient');
    const checks = {
      server: 'ok',
      database: mongoose.default.connection.readyState === 1 ? 'ok' : 'down',
      redis: redisClient.isOpen ? 'ok' : 'down',
      timestamp: new Date().toISOString()
    };
    const status = checks.database === 'ok' ? 200 : 503;
    res.status(status).json(checks);
  });

  // API routes
  app.use('/api/auth', authRouter);
  app.use('/api/itineraries', itineraryRouter);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  // Centralised error handler
  app.use(errorHandler);

  return app;
}


