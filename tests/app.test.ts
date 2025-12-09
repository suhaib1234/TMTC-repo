// Integration test suite: exercises the API end-to-end (Express + controllers + services + DB).
// For unit tests, add focused suites under tests/unit/ targeting isolated services or utilities.
import request from 'supertest';
import { createApp } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { UserModel } from '../src/models/User';
import { ItineraryModel } from '../src/models/Itinerary';

// Ensure we always use the in-memory Mongo instance and avoid Redis during tests.
process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_MONGO = 'true';

describe('Travel Itinerary API (auth + itineraries)', () => {
  const app = createApp();
  let authToken: string;
  let itineraryId: string;

  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await UserModel.deleteMany({});
    await ItineraryModel.deleteMany({});
    await disconnectDatabase();
  });

  describe('Authentication', () => {
    it('registers a new user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      authToken = res.body.token;
    });

    it('logs in an existing user', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'test@example.com',
        password: 'Password123!'
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      authToken = res.body.token;
    });
  });

  describe('Itineraries', () => {
    it('creates an itinerary', async () => {
      const res = await request(app)
        .post('/api/itineraries')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Paris Trip',
          destination: 'Paris',
          startDate: '2025-01-10',
          endDate: '2025-01-15',
          activities: [
            { time: '09:00', description: 'Visit Louvre', location: 'Louvre Museum' },
            { time: '14:00', description: 'Eiffel Tower', location: 'Champ de Mars' }
          ]
        });

      expect(res.status).toBe(201);
      expect(res.body._id).toBeDefined();
      itineraryId = res.body._id;
    });

    it('lists itineraries with pagination and filtering', async () => {
      const res = await request(app)
        .get('/api/itineraries?destination=Paris&page=1&limit=5&sort=createdAt')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.items.length).toBeGreaterThan(0);
      expect(res.body.total).toBeGreaterThan(0);
    });

    it('retrieves an itinerary by id', async () => {
      const res = await request(app)
        .get(`/api/itineraries/${itineraryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Paris Trip');
    });

    it('updates an itinerary', async () => {
      const res = await request(app)
        .put(`/api/itineraries/${itineraryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Paris Trip Updated' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Paris Trip Updated');
    });

    it('generates a shareable link and fetches shared itinerary', async () => {
      const shareRes = await request(app)
        .post(`/api/itineraries/${itineraryId}/share`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(shareRes.status).toBe(200);
      const shareableId = shareRes.body.shareableId;
      expect(shareableId).toBeDefined();

      const publicRes = await request(app).get(`/api/itineraries/share/${shareableId}`);
      expect(publicRes.status).toBe(200);
      expect(publicRes.body.userId).toBeUndefined(); // ensure sensitive data is excluded
    });

    it('deletes an itinerary', async () => {
      const res = await request(app)
        .delete(`/api/itineraries/${itineraryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(204);
    });
  });
});


