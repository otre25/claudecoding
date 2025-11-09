import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { UserModel } from '../models/User';
import { generateToken } from '../utils/jwt';
import { LoginRequest, RegisterRequest, ApiResponse } from 'shared';

const router = Router();

// Register
router.post(
  '/register',
  [
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
    body('phone').notEmpty()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          data: errors.array()
        } as ApiResponse);
      }

      const { email, password, firstName, lastName, phone }: RegisterRequest = req.body;

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User with this email already exists'
        } as ApiResponse);
      }

      // Create user
      const user = await UserModel.create(email, password, firstName, lastName, phone);

      // Generate token
      const token = generateToken(user);

      res.status(201).json({
        success: true,
        data: {
          token,
          user
        }
      } as ApiResponse);
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to register user'
      } as ApiResponse);
    }
  }
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          data: errors.array()
        } as ApiResponse);
      }

      const { email, password }: LoginRequest = req.body;

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        } as ApiResponse);
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        } as ApiResponse);
      }

      // Generate token
      const { passwordHash, ...userWithoutPassword } = user;
      const token = generateToken(userWithoutPassword);

      res.json({
        success: true,
        data: {
          token,
          user: userWithoutPassword
        }
      } as ApiResponse);
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to login'
      } as ApiResponse);
    }
  }
);

export default router;
