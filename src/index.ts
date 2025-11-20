import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import serviceRoutes from './routes/service.routes';
import { authenticateToken } from './middleware/auth';
import { getAllCategories } from './controllers/category.controller';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route (no auth required)
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/auth', authRoutes);
app.use('/category', categoryRoutes);
app.use('/category', serviceRoutes);

// GET /categories route (plural as per requirement)
app.get('/categories', authenticateToken, getAllCategories);

// Root route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to Categories & Services API',
    status: 'success',
    endpoints: {
      auth: {
        login: 'POST /auth/login',
      },
      categories: {
        create: 'POST /category',
        getAll: 'GET /categories',
        update: 'PUT /category/:categoryId',
        delete: 'DELETE /category/:categoryId',
      },
      services: {
        create: 'POST /category/:categoryId/service',
        getAll: 'GET /category/:categoryId/services',
        update: 'PUT /category/:categoryId/service/:serviceId',
        delete: 'DELETE /category/:categoryId/service/:serviceId',
      },
    },
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});
