const express = require('express');
const router = express.Router();
const {
  createTransaction,
  verifyTransaction,
  confirmWithdrawal,
  rejectTransaction
} = require('../controllers/TransactionController');

// Define routes for the transaction actions
router.post('/transactions', createTransaction); // match frontend POST
router.post('/transactions/verify', verifyTransaction);
router.post('/transactions/confirm-withdrawal', confirmWithdrawal);
router.post('/transactions/reject', rejectTransaction);

module.exports = router;
 
