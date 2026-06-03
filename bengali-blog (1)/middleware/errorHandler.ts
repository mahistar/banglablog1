import { Request, Response, NextFunction } from 'express';

// 404 Not Found MiddleWare
export function notFound(req: Request, res: Response, next: NextFunction): void {
  res.status(404).json({
    success: false,
    message: `Resource Not Found: Path ${req.method} ${req.originalUrl} does not exist.`
  });
}

// Global Error Handler
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  console.error('💥 Error caught in middleware:', err);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  // Custom response based on error type
  let message = err.message || 'An unexpected server error occurred';
  let details: any = undefined;

  // Handle Mongoose duplicate key error
  if (err.code === 11000) {
    res.status(400);
    const key = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value error: A record with that ${key} already exists.`;
    details = err.keyValue;
  }

  // Handle Mongoose validation error
  if (err.name === 'ValidationError') {
    res.status(400);
    message = 'Validation Error: Check your input data.';
    details = Object.values(err.errors || {}).map((val: any) => val.message);
  }

  // Handle CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    res.status(400);
    message = `Invalid format for field ${err.path}`;
  }

  res.status(res.statusCode || statusCode).json({
    success: false,
    message,
    details,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
}
