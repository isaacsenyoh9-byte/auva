import express from 'express';
import {
  checkout,
  confirmPayment,
  getUserOrders,
  getPendingOrder,
  getOrderById,
  cancelOrder,
} from '../controllers/orderController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/checkout', auth, checkout);
router.post('/confirm-payment', auth, confirmPayment);
router.get('/pending', auth, getPendingOrder);
router.get('/my-orders', auth, getUserOrders);
router.get('/:orderId', auth, getOrderById);
router.patch('/:orderId/cancel', auth, cancelOrder);

export default router;
