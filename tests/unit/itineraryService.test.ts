import { connectDatabase, disconnectDatabase } from '../../src/config/database';
import { itineraryService } from '../../src/services/itineraryService';
import { ItineraryModel } from '../../src/models/Itinerary';
import { UserModel } from '../../src/models/User';

// Mock Redis client to avoid external dependency during unit tests.
const getMock = jest.fn();
const setMock = jest.fn();
const delMock = jest.fn();
jest.mock('../../src/config/redisClient', () => ({
  redisClient: {
    isOpen: true,
    get: (...args: unknown[]) => getMock(...args),
    set: (...args: unknown[]) => setMock(...args),
    del: (...args: unknown[]) => delMock(...args)
  },
  connectRedis: jest.fn()
}));

describe('itineraryService (unit)', () => {
  let userId: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.USE_IN_MEMORY_MONGO = 'true';
    await connectDatabase();

    const user = await UserModel.create({
      name: 'Unit User',
      email: 'itinerary-unit@example.com',
      passwordHash: 'hashed'
    });
    userId = user.id;
  });

  afterAll(async () => {
    await UserModel.deleteMany({});
    await ItineraryModel.deleteMany({});
    await disconnectDatabase();
  });

  beforeEach(() => {
    getMock.mockReset();
    setMock.mockReset();
    delMock.mockReset();
  });

  it('creates, lists, fetches, updates, shares, and deletes an itinerary', async () => {
    // Create
    const created = await itineraryService.create(userId, {
      title: 'Unit Trip',
      destination: 'Paris',
      startDate: '2025-01-01',
      endDate: '2025-01-05',
      activities: []
    });
    expect(created.title).toBe('Unit Trip');

    // List with filters/pagination/sort
    const list = await itineraryService.list({
      userId,
      destination: 'Paris',
      page: 1,
      limit: 5,
      sort: 'createdAt'
    });
    expect(list.items.length).toBeGreaterThan(0);
    expect(list.total).toBeGreaterThan(0);

    // Fetch by id (should set cache)
    getMock.mockResolvedValueOnce(null);
    const fetched = await itineraryService.findByIdForUser(userId, created.id);
    expect(fetched.id).toBe(created.id);
    expect(setMock).toHaveBeenCalled();

    // Update (should invalidate cache)
    const updated = await itineraryService.update(userId, created.id, { title: 'Updated Trip' });
    expect(updated.title).toBe('Updated Trip');
    expect(delMock).toHaveBeenCalled();

    // Shareable link
    const shared = await itineraryService.generateShareableLink(userId, created.id);
    expect(shared.shareableId).toBeDefined();
    const publicView = await itineraryService.findByShareableId(shared.shareableId!);
    expect(publicView).toBeTruthy();
    // Should exclude userId in public view
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((publicView as any).userId).toBeUndefined();

    // Delete
    await itineraryService.remove(userId, created.id);
    const afterDelete = await ItineraryModel.findById(created.id);
    expect(afterDelete).toBeNull();
  });
});


