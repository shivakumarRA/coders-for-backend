import { Request, Response } from 'express';
import { generateToken } from '../utils/jwt';

const ADMIN_EMAIL = 'admin@codesfortomorrow.com';
const ADMIN_PASSWORD = 'Admin123!@#';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
      return;
    }

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    const token = generateToken({ email });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

