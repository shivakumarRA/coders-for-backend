import { Router } from 'express';
import {
  createService,
  getServicesByCategory,
  updateService,
  deleteService,
} from '../controllers/service.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/:categoryId/service', createService);
router.get('/:categoryId/services', getServicesByCategory);
router.put('/:categoryId/service/:serviceId', updateService);
router.delete('/:categoryId/service/:serviceId', deleteService);

export default router;

