import { Router } from 'express';
import {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All category routes require authentication
router.use(authenticateToken);

router.post('/', createCategory);
router.get('/', getAllCategories);
router.put('/:categoryId', updateCategory);
router.delete('/:categoryId', deleteCategory);

export default router;

