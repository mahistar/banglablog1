import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from '../config/db';
import { seedDatabase } from '../config/seed';

import authRoutes from '../routes/authRoutes';
import categoryRoutes from '../routes/categoryRoutes';
import postRoutes from '../routes/postRoutes';

import { notFound, errorHandler } from '../middleware/errorHandler';

dotenv.config();

const app = express();

// Enable standard JSON and UrlEncoded parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lazy initializer / Connection Cache status variables
let isInitialised = false;

app.use(async (req, res, next) => {
  if (!isInitialised) {
    try {
      // Establish Cached DB connection pool
      await connectDB();
      // Ensure seed checks run
      await seedDatabase();
      isInitialised = true;
    } catch (err) {
      console.error('⚠️ [Serverless Lazy Init Error]:', err);
    }
  }
  next();
});

// Mount modular API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/posts', postRoutes);

// General healthy status probe endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    databaseFallback: !process.env.MONGODB_URI,
    environment: 'vercel-serverless'
  });
});

// Handle unregistered routes and global exceptions
app.use(notFound);
app.use(errorHandler);

// Export Express instance for Vercel
export default app;
