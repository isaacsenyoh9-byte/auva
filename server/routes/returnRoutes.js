import express from 'express';
import {
  requestReturn,
  getUserReturns,
  getReturnDetails,
  getAllReturns,
  approveReturn,
  rejectReturn,
  markReturnShipped,
  receiveReturn,
} from '../controllers/returnController.js';
import { auth, adminAuth } from '../middleware/auth.js';

const router = express.Router();

// User routes
router.post('/request', auth, requestReturn);
router.get('/my-returns', auth, getUserReturns);
router.get('/:returnId', auth, getReturnDetails);

// Admin routes
router.get('/admin/all', adminAuth, getAllReturns);
router.patch('/:returnId/approve', adminAuth, approveReturn);
router.patch('/:returnId/reject', adminAuth, rejectReturn);
router.patch('/:returnId/shipped', adminAuth, markReturnShipped);
router.patch('/:returnId/receive', adminAuth, receiveReturn);

export default router;
