import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/authController';
import { validateRequest } from '../middleware/validateRequest';

export const authRouter = Router();

// POST /api/auth/register
authRouter.post(
  '/register',
  [
    body('name').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 chars'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password')
      .isString()
      .isLength({ min: 8, max: 128 })
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
      .withMessage('Password needs 8+ chars, upper, lower, number, special (@$!%*?&)')
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) => authController.register(req, res, next)
);

// POST /api/auth/login
authRouter.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required')
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) => authController.login(req, res, next)
);


