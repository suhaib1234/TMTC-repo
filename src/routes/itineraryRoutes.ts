import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { itineraryController } from '../controllers/itineraryController';

export const itineraryRouter = Router();

const activityValidation = body('activities').isArray().optional().withMessage('Activities must be an array');

const createUpdateValidations = [
  body('title').isString().trim().notEmpty().withMessage('Title is required'),
  body('destination').isString().trim().notEmpty().withMessage('Destination is required'),
  body('startDate').isISO8601().withMessage('startDate must be a valid ISO date'),
  body('endDate').isISO8601().withMessage('endDate must be a valid ISO date'),
  activityValidation
];

// Protected CRUD routes (GET by ID is cached at the service layer)
itineraryRouter.post(
  '/',
  authenticate,
  createUpdateValidations,
  (req: Request, res: Response, next: NextFunction) =>
    itineraryController.create(req, res, next)
);

itineraryRouter.get('/', authenticate, (req: Request, res: Response, next: NextFunction) =>
  itineraryController.list(req, res, next)
);

itineraryRouter.get('/:id', authenticate, (req: Request, res: Response, next: NextFunction) =>
  itineraryController.getById(req, res, next)
);

itineraryRouter.put(
  '/:id',
  authenticate,
  [
    body('title').optional().isString().trim().notEmpty(),
    body('destination').optional().isString().trim().notEmpty(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    activityValidation
  ],
  (req: Request, res: Response, next: NextFunction) => itineraryController.update(req, res, next)
);

itineraryRouter.delete(
  '/:id',
  authenticate,
  (req: Request, res: Response, next: NextFunction) => itineraryController.remove(req, res, next)
);

// Generate shareable link (protected)
itineraryRouter.post(
  '/:id/share',
  authenticate,
  (req: Request, res: Response, next: NextFunction) =>
    itineraryController.generateShareLink(req, res, next)
);

// Public shareable endpoint (no authentication)
itineraryRouter.get(
  '/share/:shareableId',
  (req: Request, res: Response, next: NextFunction) =>
    itineraryController.getShared(req, res, next)
);


