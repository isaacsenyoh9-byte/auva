import express from 'express';
import {
  addProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrderStatus,
  deletePendingOrder,
  getAdminStats,
  createCoupon,
  getAllCoupons,
  updateCoupon,
  deactivateCoupon,
  getAllUsers,
  deactivateUser,
} from '../controllers/adminController.js';
import { adminAuth } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected by adminAuth middleware
router.use(adminAuth);

// Products
router.post('/products', addProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Orders
router.get('/orders', getAllOrders);
router.patch('/orders/:orderId', updateOrderStatus);
router.delete('/orders/:orderId', deletePendingOrder);

// Statistics
router.get('/stats', getAdminStats);

// Coupons
router.post('/coupons', createCoupon);
router.get('/coupons', getAllCoupons);
router.put('/coupons/:couponId', updateCoupon);
router.delete('/coupons/:couponId', deactivateCoupon);

// Users
router.get('/users', getAllUsers);
router.patch('/users/:userId/deactivate', deactivateUser);

export default router;
