import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { connectDB } from './config/db';
import { seedDatabase } from './config/seed';

import authRoutes from './routes/authRoutes';
import categoryRoutes from './routes/categoryRoutes';
import postRoutes from './routes/postRoutes';

import { notFound, errorHandler } from './middleware/errorHandler';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Parse JSON and urlencoded request bodies (Required!)
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 2. Initialize Database & run Seed check
  await connectDB();
  await seedDatabase();

  // 3. Mount Backend API Endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/posts', postRoutes);

  // Health endpoint to confirm server activity quickly
  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date(),
      databaseFallback: !process.env.MONGODB_URI
    });
  });

  // 4. Vite Dynamic Middleware / Production Static Serve
  if (process.env.NODE_ENV !== 'production') {
    console.log('⚡ Starting development environment with active Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('🚚 Starting production environment, serving bundled web builds...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Global Error & 404 Interceptor Middlewares
  app.use(notFound);
  app.use(errorHandler);

  // 6. Start listening on Port 3000 at 0.0.0.0 (Mandatory for Ingress routing!)
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🚀 Server is actively running on: http://localhost:${PORT}`);
    console.log(`🩺 Check system health at: http://localhost:${PORT}/api/health\n`);
  });
}

startServer().catch((err) => {
  console.error('💥 Failed to start Express host server:', err);
});
