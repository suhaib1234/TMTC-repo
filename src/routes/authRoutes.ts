import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/authController';

export const authRouter = Router();

// POST /api/auth/register
authRouter.post(
  '/register',
  [
    body('name').isString().trim().isLength({ min: 2 }).withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isString()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
  ],
  (req: Request, res: Response, next: NextFunction) => authController.register(req, res, next)
);

// POST /api/auth/login
authRouter.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().withMessage('Password is required')
  ],
  (req: Request, res: Response, next: NextFunction) => authController.login(req, res, next)
);


