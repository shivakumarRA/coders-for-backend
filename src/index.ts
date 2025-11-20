import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import serviceRoutes from './routes/service.routes';
import { authenticateToken } from './middleware/auth';
import { getAllCategories } from './controllers/category.controller';
import { testConnection } from './config/test-connection';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req: Request, res: Response, next) => {
  const originalUrl = req.url;
  if (originalUrl.includes('%0A') || originalUrl.includes('%0D')) {
    const cleanedUrl = decodeURIComponent(originalUrl)
      .replace(/\n/g, '')
      .replace(/\r/g, '')
      .trim();
    req.url = cleanedUrl;
  }
  next();
});

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/auth', authRoutes);
app.use('/category', categoryRoutes);
app.use('/category', serviceRoutes);
app.get('/categories', authenticateToken, getAllCategories);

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

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

app.use((err: Error, req: Request, res: Response, next: any) => {
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

app.listen(PORT, async () => {
  await testConnection();
});
