const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  serialNumber: String,
  senderName: String,
  receiverName: String,
  autoCode: String,
  senderContact: String,
  receiverContact: String,
  manualCode: String, // Secure code
  depositOffice: String,
  withdrawalOffice: String,
  sendDate: Date,
  collectDate: Date,
  bank: String,
  usdAmount: Number,
  cnyAmount: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);
