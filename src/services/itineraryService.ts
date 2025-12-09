import { StatusCodes } from 'http-status-codes';
import { ItineraryModel, IItinerary, IActivity } from '../models/Itinerary';
import { redisClient } from '../config/redisClient';
import { generateShareId } from '../utils/id';
import { emailService } from './emailService';
import { UserModel } from '../models/User';
import { ApiError } from '../utils/ApiError';

export interface CreateItineraryInput {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  activities: IActivity[];
}

export type UpdateItineraryInput = Partial<CreateItineraryInput>;

export interface QueryItinerariesInput {
  userId: string;
  page?: number;
  limit?: number;
  sort?: string;
  destination?: string;
}

const CACHE_PREFIX = 'itinerary:';
const CACHE_TTL_SECONDS = 60 * 5; // 5 minutes

class ItineraryService {
  async create(userId: string, input: CreateItineraryInput): Promise<IItinerary> {
    const itinerary = await ItineraryModel.create({
      userId,
      title: input.title,
      destination: input.destination,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      activities: input.activities
    });

    // Fire-and-forget email notification if enabled.
    // In a production environment, this should be offloaded to a message queue (e.g., BullMQ/Redis)
    // to ensure reliability and scalability.
    this.sendEmailSafely(userId, itinerary);

    return itinerary;
  }

  private async sendEmailSafely(userId: string, itinerary: IItinerary): Promise<void> {
    try {
      const user = await UserModel.findById(userId).lean();
      if (user?.email) {
        await emailService.sendItineraryCreated(user.email, itinerary);
      }
    } catch (err) {
      // Log error but do not fail the request
      console.error('Failed to send itinerary creation email', err);
    }
  }



  async findByIdForUser(userId: string, id: string): Promise<IItinerary> {
    const cacheKey = `${CACHE_PREFIX}${userId}:${id}`;

    // Attempt to serve from cache first for performance
    if (redisClient.isOpen) {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as IItinerary;
      }
    }

    const itinerary = await ItineraryModel.findOne({ _id: id, userId });
    if (!itinerary) {
      throw new ApiError('Itinerary not found', StatusCodes.NOT_FOUND);
    }

    if (redisClient.isOpen) {
      await redisClient.set(cacheKey, JSON.stringify(itinerary), {
        EX: CACHE_TTL_SECONDS
      });
    }

    return itinerary;
  }

  async invalidateCache(userId: string, id: string): Promise<void> {
    const cacheKey = `${CACHE_PREFIX}${userId}:${id}`;
    if (redisClient.isOpen) {
      await redisClient.del(cacheKey);
    }
  }

  async list(query: QueryItinerariesInput) {
    const MAX_LIMIT = 100;
    const DEFAULT_LIMIT = 10;

    const page = query.page && query.page > 0 ? query.page : 1;
    const limit = Math.min(query.limit && query.limit > 0 ? query.limit : DEFAULT_LIMIT, MAX_LIMIT);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      userId: query.userId
    };
    if (query.destination) {
      filter.destination = { $regex: query.destination, $options: 'i' };
    }

    const sortField = query.sort ?? 'createdAt';
    const validSortFields = ['createdAt', 'startDate', 'title', 'destination'];

    // Determine sort direction and field
    const isDescending = sortField.startsWith('-');
    const cleanSortField = sortField.replace(/^-/, '');

    const sort: Record<string, 1 | -1> = {};

    if (validSortFields.includes(cleanSortField)) {
      sort[cleanSortField] = isDescending ? -1 : 1;
    } else {
      sort.createdAt = -1; // Default fallback
    }

    const [items, total] = await Promise.all([
      ItineraryModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ItineraryModel.countDocuments(filter)
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    };
  }

  async update(userId: string, id: string, input: UpdateItineraryInput): Promise<IItinerary> {
    const itinerary = await ItineraryModel.findOneAndUpdate(
      { _id: id, userId },
      {
        ...(input.title && { title: input.title }),
        ...(input.destination && { destination: input.destination }),
        ...(input.startDate && { startDate: new Date(input.startDate) }),
        ...(input.endDate && { endDate: new Date(input.endDate) }),
        ...(input.activities && { activities: input.activities })
      },
      { new: true }
    );

    if (!itinerary) {
      throw new ApiError('Itinerary not found', StatusCodes.NOT_FOUND);
    }

    await this.invalidateCache(userId, id);

    return itinerary;
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await ItineraryModel.findOneAndDelete({ _id: id, userId });
    if (!result) {
      throw new ApiError('Itinerary not found', StatusCodes.NOT_FOUND);
    }

    await this.invalidateCache(userId, id);
  }

  /**
   * Generates a shareable ID and persists it on the itinerary.
   */
  async generateShareableLink(userId: string, id: string): Promise<IItinerary> {
    const shareableId = generateShareId();

    const itinerary = await ItineraryModel.findOneAndUpdate(
      { _id: id, userId },
      { shareableId },
      { new: true }
    );

    if (!itinerary) {
      throw new ApiError('Itinerary not found', StatusCodes.NOT_FOUND);
    }

    return itinerary;
  }

  /**
   * Finds a publicly shared itinerary by its shareable ID.
   */
  async findByShareableId(shareableId: string): Promise<Partial<IItinerary> | null> {
    const itinerary = await ItineraryModel.findOne({ shareableId });
    if (!itinerary) {
      return null;
    }

    // Exclude sensitive data like userId
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { userId: _userId, ...safe } = itinerary.toObject();
    return safe;
  }
}

export const itineraryService = new ItineraryService();


