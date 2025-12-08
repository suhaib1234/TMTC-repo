import { connectDatabase, disconnectDatabase } from '../../src/config/database';
import { authService } from '../../src/services/authService';
import { UserModel } from '../../src/models/User';

// Unit test suite for authService (business logic level, no HTTP layer).
describe('authService (unit)', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.USE_IN_MEMORY_MONGO = 'true';
    await connectDatabase();
  });

  afterAll(async () => {
    await UserModel.deleteMany({});
    await disconnectDatabase();
  });

  it('registers a new user with hashed password and returns token', async () => {
    const result = await authService.register({
      name: 'Unit User',
      email: 'unit@example.com',
      password: 'secret123'
    });

    expect(result.user.email).toBe('unit@example.com');
    expect(result.token).toBeDefined();
    const stored = await UserModel.findOne({ email: 'unit@example.com' }).lean();
    expect(stored).toBeTruthy();
    expect(stored?.passwordHash).not.toBe('secret123'); // should be hashed
  });

  it('logs in an existing user and returns token', async () => {
    const result = await authService.login({
      email: 'unit@example.com',
      password: 'secret123'
    });
    expect(result.token).toBeDefined();
    expect(result.user.email).toBe('unit@example.com');
  });

  it('throws on invalid password', async () => {
    await expect(
      authService.login({ email: 'unit@example.com', password: 'wrongpass' })
    ).rejects.toThrow('Invalid email or password');
  });
});


