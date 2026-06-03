import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-this-in-production';

export interface AuthenticatedRequest extends Request {
  adminId?: string;
}

export function protect(req: Request, res: Response, next: NextFunction): void {
  let token: string | undefined;

  // Check header for Bearer token
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Not authorized, token is missing. Please provide a valid Bearer token in the authorization header.'
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    
    // Attach decoded admin id to request object
    (req as AuthenticatedRequest).adminId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Not authorized, token is invalid or expired.'
    });
  }
}
