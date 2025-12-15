const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/newresto_mern_v1')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Add this to server.js after mongoose.connect
mongoose.connection.on('connected', () => {
  console.log(`✅ Connected to database: ${mongoose.connection.db.databaseName}`);
});

// Routes
const userRoutes = require('./routes/userRoutes');
// Add after user routes
const foodRoutes = require('./routes/foodRoutes');
const orderRoutes = require('./routes/orderRoutes');
const logRoutes = require('./routes/logRoutes');

app.use('/api/users', userRoutes);

app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/logs', logRoutes);

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'MERN Auth API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


