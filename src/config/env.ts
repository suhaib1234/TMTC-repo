import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralised environment configuration.
 * This keeps all configurable values in one place and makes the app easier to tune for scale.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 3001,
  // Default to localhost for smoother local development; Docker compose overrides this.
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/tmtc',
  // Allow spinning up an in-memory MongoDB for local/dev when a real instance is not available.
  useInMemoryMongo:
    process.env.USE_IN_MEMORY_MONGO === 'true' || process.env.NODE_ENV === 'test',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  emailEnabled: process.env.EMAIL_ENABLED === 'true',
  emailFrom: process.env.EMAIL_FROM ?? 'no-reply@example.com',
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? ''
};


