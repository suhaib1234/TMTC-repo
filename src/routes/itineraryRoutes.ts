import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { itineraryController } from '../controllers/itineraryController';
import { validateRequest } from '../middleware/validateRequest';

export const itineraryRouter = Router();

const activityValidation = [
  body('activities').optional().isArray().withMessage('Activities must be an array'),
  body('activities.*.time')
    .optional()
    .isString()
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be HH:MM (24h)'),
  body('activities.*.description')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 500 })
    .withMessage('Description required, max 500 chars'),
  body('activities.*.location')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 200 })
    .withMessage('Location required, max 200 chars')
];

const createUpdateValidations = [
  body('title').isString().trim().notEmpty().isLength({ min: 1, max: 200 }).withMessage('Title 1-200 chars'),
  body('destination').isString().trim().notEmpty().isLength({ min: 1, max: 200 }).withMessage('Destination 1-200 chars'),
  body('startDate').isISO8601().withMessage('startDate must be a valid ISO date'),
  body('endDate')
    .isISO8601()
    .withMessage('endDate must be a valid ISO date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('endDate must be after startDate');
      }
      return true;
    }),
  ...activityValidation
];

// Protected CRUD routes (GET by ID is cached at the service layer)
itineraryRouter.post(
  '/',
  authenticate,
  createUpdateValidations,
  validateRequest,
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
    body('title').optional().isString().trim().notEmpty().isLength({ min: 1, max: 200 }),
    body('destination').optional().isString().trim().notEmpty().isLength({ min: 1, max: 200 }),
    body('startDate').optional().isISO8601(),
    body('endDate')
      .optional()
      .isISO8601()
      .custom((value, { req }) => {
        if (!value) return true;
        if (req.body.startDate && new Date(value) <= new Date(req.body.startDate)) {
          throw new Error('endDate must be after startDate');
        }
        return true;
      }),
    ...activityValidation
  ],
  validateRequest,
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


