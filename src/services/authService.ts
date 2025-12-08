import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { UserModel, IUser } from '../models/User';
import { generateAccessToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Pick<IUser, '_id' | 'email' | 'name' | 'createdAt' | 'updatedAt'>;
  token: string;
}

class AuthService {
  /**
   * Registers a new user with a hashed password.
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new ApiError('Email is already registered', StatusCodes.CONFLICT);
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await UserModel.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash
    });

    const token = generateAccessToken({ userId: user.id, email: user.email });

    return {
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    };
  }

  /**
   * Authenticates a user and returns an access token.
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new ApiError('Invalid email or password', StatusCodes.UNAUTHORIZED);
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new ApiError('Invalid email or password', StatusCodes.UNAUTHORIZED);
    }

    const token = generateAccessToken({ userId: user.id, email: user.email });

    return {
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    };
  }
}

export const authService = new AuthService();


