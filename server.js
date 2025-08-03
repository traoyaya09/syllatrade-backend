const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const transactionRoutes = require('./routes/TransactionRoute');
const app = express();

// ✅ Define allowed origins
const allowedOrigins = [
  'https://syllatrade.co',
  'https://www.syllatrade.co',
  'https://syllatrade-frontend.vercel.app'
];



// ✅ Enhanced CORS middleware
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // Allow non-browser requests
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('CORS not allowed for this origin: ' + origin));
    }
  },
  credentials: true, // Allows cookies and authorization headers if needed
}));

// ✅ Middleware to parse incoming JSON
app.use(express.json());

// ✅ Base route
app.use('/api', transactionRoutes);

// ✅ Health check route for Render
app.get('/healthz', (req, res) => {
  res.status(200).send('OK');
});

// ✅ MongoDB connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    // Listen on all interfaces
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running at http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });
