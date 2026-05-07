import express from 'express';
import {
  getProducts,
  getProductById,
  getProductBySlug,
  addProductReview,
  getFeaturedProducts,
} from '../controllers/productController.js';
import { auth, optional } from '../middleware/auth.js';

const router = express.Router();

router.get('/featured', getFeaturedProducts);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.get('/slug/:slug', getProductBySlug);
router.post('/:productId/review', auth, addProductReview);

export default router;
