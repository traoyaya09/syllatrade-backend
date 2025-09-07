import Transaction from '../models/TransactionModel.js';
import crypto from 'crypto';
import QRCode from 'qrcode';
import dayjs from 'dayjs';

// Helper: format transaction data for response
const formatTransaction = async (transaction) => {
  const formattedSendDate = dayjs(transaction.sendDate).format('YYYY-MM-DD ');
  const formattedCollectDate = dayjs(transaction.collectDate).format('YYYY-MM-DD ');

  const qrData = JSON.stringify({
    manualCode: transaction.manualCode,
    transactionId: transaction._id,
    senderName: transaction.senderName,
    receiverName: transaction.receiverName,
    usdAmount: transaction.usdAmount,
    cnyAmount: transaction.cnyAmount,
    depositOffice: transaction.depositOffice,
    withdrawalOffice: transaction.withdrawalOffice,
    sendDate: formattedSendDate,
    collectDate: formattedCollectDate,
    bank: transaction.bank
  });

  const qrCode = await QRCode.toDataURL(qrData);

  return {
    transactionId: transaction._id,
    serialNumber: transaction.serialNumber,
    senderName: transaction.senderName,
    receiverName: transaction.receiverName,
    autoCode: transaction.autoCode,
    senderContact: transaction.senderContact,
    receiverContact: transaction.receiverContact,
    manualCode: transaction.manualCode,
    depositOffice: transaction.depositOffice,
    withdrawalOffice: transaction.withdrawalOffice,
    sendDate: formattedSendDate,
    collectDate: formattedCollectDate,
    bank: transaction.bank,
    usdAmount: transaction.usdAmount,
    cnyAmount: transaction.cnyAmount,
    status: transaction.status,
    createdAt: dayjs(transaction.createdAt).format('YYYY-MM-DD '),
    qrCode
  };
};

// Create Transaction
// Create Transaction
export const createTransaction = async (req, res) => {
  try {
    const {
      receiverName,
      autoCode,
      receiverContact,
      depositOffice,
      withdrawalOffice,
      sendDate,
      collectDate,
      bank,
      usdAmount,
      cnyAmount
    } = req.body;

    let senderName, senderContact;

    // If admin, allow manual sender info
    if (req.user.role === 'admin') {
      senderName = req.body.senderName;
      senderContact = req.body.senderContact;
    } else {
      // Non-admin: always use authenticated user info
      senderName = req.user.name;
      senderContact = req.user.email;
    }

    const manualCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const transaction = new Transaction({
      serialNumber: `TXN-${Date.now()}`, // auto-generate if not sent
      senderName,
      receiverName,
      autoCode,
      senderContact,
      receiverContact,
      manualCode,
      depositOffice,
      withdrawalOffice,
      sendDate,
      collectDate,
      bank,
      usdAmount,
      cnyAmount,
      user: req.user._id
    });

    await transaction.save();

    const responseData = await formatTransaction(transaction);

    res.status(201).json(responseData);

  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error while creating transaction' });
  }
};

// Get Transaction by ID (enforce access)
export const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ message: "Transaction ID is required" });

    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });

    // Enforce user-specific access
    if (req.user.role !== 'admin' &&
        transaction.senderContact !== req.user.email &&
        transaction.receiverContact !== req.user.email) {
      return res.status(403).json({ message: "Access denied" });
    }

    const responseData = await formatTransaction(transaction);
    res.status(200).json(responseData);
  } catch (error) {
    console.error("Get transaction by ID error:", error);
    res.status(500).json({ message: "Server error while fetching transaction" });
  }
};

// Get all transactions (user-specific or admin)
export const getTransactions = async (req, res) => {
  try {
    let transactions;

    // ✅ If hitting /transactions/admin/all AND role is admin → return all
    if (req.user.role === "admin" && req.originalUrl.includes("/admin/all")) {
      transactions = await Transaction.find().sort({ createdAt: -1 });
    } else {
      // ✅ Otherwise → only transactions belonging to current user
      transactions = await Transaction.find({
        $or: [
          { senderContact: req.user.email },
          { receiverContact: req.user.email }
        ]
      }).sort({ createdAt: -1 });
    }

    const responseData = await Promise.all(transactions.map(formatTransaction));
    res.status(200).json({ transactions: responseData });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ message: "Server error while fetching transactions" });
  }
};


// Verify, confirm, reject now enforce admin role if route is admin
export const verifyTransaction = async (req, res) => {
  try {
    const id = req.params.id || req.body.transactionId;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    // Only admin can verify via admin route
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    transaction.status = 'Verified';
    transaction.history = transaction.history || [];
    transaction.history.push({ action: 'Verified', date: new Date(), by: req.user.email });
    await transaction.save();

    res.status(200).json({ transaction: await formatTransaction(transaction) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error verifying transaction' });
  }
};

// Confirm Withdrawal (Admin only)
export const confirmWithdrawal = async (req, res) => {
  try {
    const id = req.params.id || req.body.transactionId;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    transaction.status = 'Withdrawn';
    transaction.history = transaction.history || [];
    transaction.history.push({ action: 'Withdrawn', date: new Date(), by: req.user.email });
    await transaction.save();

    res.status(200).json({ transaction: await formatTransaction(transaction) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error confirming withdrawal' });
  }
};

// Reject Transaction (Admin only)
export const rejectTransaction = async (req, res) => {
  try {
    const id = req.params.id || req.body.transactionId;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });

    transaction.status = 'Rejected';
    transaction.history = transaction.history || [];
    transaction.history.push({ action: 'Rejected', date: new Date(), by: req.user.email });
    await transaction.save();

    res.status(200).json({ transaction: await formatTransaction(transaction) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error rejecting transaction' });
  }
};


// Get Transaction History
export const getTransactionHistory = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const transaction = await Transaction.findById(transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    // Enforce user-specific access
    if (req.user.role !== 'admin' &&
        transaction.senderContact !== req.user.email &&
        transaction.receiverContact !== req.user.email) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json({ history: transaction.history || [] });
  } catch (error) {
    console.error('Get transaction history error:', error);
    res.status(500).json({ message: 'Server error while fetching transaction history' });
  }
};
