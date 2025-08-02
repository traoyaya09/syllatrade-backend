const Transaction = require('../models/TransactionModel');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const QRCode = require('qrcode');
const mongoose = require('mongoose');

exports.createTransaction = async (req, res) => {
  try {
    const {
      serialNumber,
      senderName,
      receiverName,
      autoCode,
      senderContact,
      receiverContact,
      depositOffice,
      withdrawalOffice,
      sendDate,
      collectDate,
      bank,
      usdAmount,
      cnyAmount
    } = req.body;

    const manualCode = crypto.randomBytes(3).toString('hex').toUpperCase(); // e.g. "A3F5BC"

    const transaction = new Transaction({
      serialNumber,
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
      cnyAmount
    });

    await transaction.save();

    // Generate QR code containing transaction details
    const qrData = JSON.stringify({
      manualCode: transaction.manualCode,
      transactionId: transaction._id,
      senderName: transaction.senderName,
      receiverName: transaction.receiverName,
      usdAmount: transaction.usdAmount,
      cnyAmount: transaction.cnyAmount,
      depositOffice: transaction.depositOffice,
      withdrawalOffice: transaction.withdrawalOffice,
      sendDate: transaction.sendDate,
      collectDate: transaction.collectDate,
      bank: transaction.bank
    });

    // Generate QR code as a data URL
    QRCode.toDataURL(qrData, (err, url) => {
      if (err) {
        return res.status(500).json({ message: 'Error generating QR code' });
      }

      // Send back the full transaction data and QR code
      res.status(201).json({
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
        sendDate: transaction.sendDate,
        collectDate: transaction.collectDate,
        bank: transaction.bank,
        usdAmount: transaction.usdAmount,
        cnyAmount: transaction.cnyAmount,
        createdAt: transaction.createdAt,
        qrCode: url  // Include the QR code URL in the response
      });
    });

  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.verifyTransaction = async (req, res) => {
  try {
    const { transactionId } = req.body;
    console.log('Received transactionId:', transactionId);

    if (!transactionId) {
      return res.status(400).json({ error: 'Transaction ID is required' });
    }

    // Convert to ObjectId
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    return res.status(200).json({ message: 'Transaction verified', transaction });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};



// Confirm Withdrawal
exports.confirmWithdrawal = async (req, res) => {
  try {
    const { transactionId } = req.body;
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Check if the transaction has already been processed or rejected
    if (transaction.status === 'Withdrawn' || transaction.status === 'Rejected') {
      return res.status(400).json({ message: 'Transaction has already been processed or rejected' });
    }

    // Update transaction status to "Withdrawn"
    transaction.status = 'Withdrawn';
    await transaction.save();

    res.status(200).json({ message: 'Withdrawal confirmed successfully', transaction });
  } catch (error) {
    console.error('Error confirming withdrawal:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reject Invalid Transaction
exports.rejectTransaction = async (req, res) => {
  try {
    const { transactionId } = req.body;
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    // Update transaction status to "Rejected"
    transaction.status = 'Rejected';
    await transaction.save();

    res.status(200).json({ message: 'Transaction rejected successfully', transaction });
  } catch (error) {
    console.error('Error rejecting transaction:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
