import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralised environment configuration.
 * This keeps all configurable values in one place and makes the app easier to tune for scale.
 * Validates required production environment variables.
 */
function validateProductionEnv(): void {
  if (process.env.NODE_ENV === 'production') {
    const required = ['JWT_SECRET', 'MONGO_URI'];
    const missing = required.filter(
      (key) => !process.env[key] || process.env[key] === 'dev-secret-change-me'
    );
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables in production: ${missing.join(', ')}`);
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long in production');
    }
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 3001,
  // Default to localhost for smoother local development; Docker compose overrides this.
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/tmtc',
  // Allow spinning up an in-memory MongoDB for local/dev when a real instance is not available.
  useInMemoryMongo:
    process.env.USE_IN_MEMORY_MONGO === 'true' || process.env.NODE_ENV === 'test',
  jwtSecret: (() => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret === 'dev-secret-change-me') {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET must be set in production');
      }
      return 'dev-secret-change-me';
    }
    return secret;
  })(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  redisUrl: process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  emailEnabled: process.env.EMAIL_ENABLED === 'true',
  emailFrom: process.env.EMAIL_FROM ?? 'no-reply@example.com',
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || []
};

// Validate production environment on module load
validateProductionEnv();


