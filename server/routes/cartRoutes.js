import express from 'express';
import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cartController.js';
import { auth, optional } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optional, addToCart);
router.get('/', optional, getCart);
router.put('/:itemId', optional, updateCartItem);
router.delete('/:itemId', optional, removeFromCart);
router.delete('/', optional, clearCart);

export default router;
