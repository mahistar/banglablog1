import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-this-in-production';

/**
 * @desc    Authenticate admin & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, password } = req.body;

    // 1. Validation
    if (!username || !password) {
      res.status(400);
      throw new Error('Please enter both your admin username and password.');
    }

    // 2. Look up Admin
    const admin = await Admin.findOne({ username: username.toLowerCase().trim() });
    if (!admin) {
      res.status(401);
      throw new Error('Invalid admin credentials. Please double check username/password.');
    }

    // 3. Compare passwords
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid admin credentials. Please double check username/password.');
    }

    // 4. Generate JWT Token (valid for 30 days)
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(200).json({
      success: true,
      message: 'Logged in successfully as administrator.',
      admin: {
        id: admin._id,
        username: admin.username
      },
      token
    });
  } catch (error) {
    next(error);
  }
}
