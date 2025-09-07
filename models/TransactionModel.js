import mongoose from 'mongoose';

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
  status: {
    type: String,
    enum: ['Pending', 'Withdrawn', 'Rejected'],
    default: 'Pending'
  },
  createdAt: { type: Date, default: Date.now }
});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
