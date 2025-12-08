import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthPayload } from '../middleware/authMiddleware';

/**
 * Generates a signed JWT token for the given user payload.
 * Wrapped in a small helper so token creation is centralised and easy to test.
 */
export function generateAccessToken(payload: AuthPayload): string {
  const secret: Secret = env.jwtSecret;
  const options: SignOptions = {
    // Cast here to satisfy the slightly stricter jsonwebtoken typings while still
    // keeping configuration as a simple string like "1h".
    expiresIn: env.jwtExpiresIn as unknown as SignOptions['expiresIn']
  };

  return jwt.sign(payload, secret, options);
}



