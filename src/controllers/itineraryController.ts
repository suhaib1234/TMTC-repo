import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { StatusCodes } from 'http-status-codes';
import { itineraryService } from '../services/itineraryService';

export class ItineraryController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(StatusCodes.BAD_REQUEST).json({ message: 'Validation failed', errors: errors.array() });
        return;
      }

      const userId = req.user!.userId;
      const itinerary = await itineraryService.create(userId, req.body);
      res.status(StatusCodes.CREATED).json(itinerary);
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;

      const { page, limit, sort, destination } = req.query;

      const result = await itineraryService.list({
        userId,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        sort: sort as string | undefined,
        destination: destination as string | undefined
      });

      res.status(StatusCodes.OK).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const itinerary = await itineraryService.findByIdForUser(userId, req.params.id);
      res.status(StatusCodes.OK).json(itinerary);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(StatusCodes.BAD_REQUEST).json({ message: 'Validation failed', errors: errors.array() });
        return;
      }

      const userId = req.user!.userId;
      const itinerary = await itineraryService.update(userId, req.params.id, req.body);
      res.status(StatusCodes.OK).json(itinerary);
    } catch (error) {
      next(error);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      await itineraryService.remove(userId, req.params.id);
      res.status(StatusCodes.NO_CONTENT).send();
    } catch (error) {
      next(error);
    }
  }

  async generateShareLink(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const itinerary = await itineraryService.generateShareableLink(userId, req.params.id);
      res.status(StatusCodes.OK).json({
        shareableId: itinerary.shareableId
      });
    } catch (error) {
      next(error);
    }
  }

  async getShared(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const itinerary = await itineraryService.findByShareableId(req.params.shareableId);
      if (!itinerary) {
        res.status(StatusCodes.NOT_FOUND).json({ message: 'Itinerary not found' });
        return;
      }
      res.status(StatusCodes.OK).json(itinerary);
    } catch (error) {
      next(error);
    }
  }
}

export const itineraryController = new ItineraryController();


