import express from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  getTransactionHistory,
  verifyTransaction,
  confirmWithdrawal,
  rejectTransaction
} from '../controllers/TransactionController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();
// ---------------- User Routes ----------------
router.post('/', protect, createTransaction);
router.get('/', protect, getTransactions);

// ---------------- Admin Routes ----------------
router.get('/admin/all', protect, admin, getTransactions);
router.post('/admin/:id/verify', protect, admin, verifyTransaction);
router.post('/admin/:id/confirm', protect, admin, confirmWithdrawal);
router.post('/admin/:id/reject', protect, admin, rejectTransaction);

// ---------------- User Routes with ID ----------------
router.get('/:id', protect, getTransactionById);
router.get('/:id/history', protect, getTransactionHistory);

export default router;
