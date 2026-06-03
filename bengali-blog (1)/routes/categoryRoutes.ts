import { Router } from 'express';
import { getCategories, createCategory } from '../controllers/categoryController';
import { protect } from '../middleware/auth';

const router = Router();

// Route: GET /api/categories -> Public
router.get('/', getCategories);

// Route: POST /api/categories -> Admin Protected
router.post('/', protect, createCategory);

export default router;
