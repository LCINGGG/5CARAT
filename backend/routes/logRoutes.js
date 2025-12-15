const express = require('express');
const router = express.Router();
const Log = require('../models/Log');
const { auth, requireAdmin } = require('../middleware/auth');

// Get all logs (admin only)
router.get('/', auth, requireAdmin, async (req, res) => {
  try {
    const { action, userId, dateRange, search } = req.query;
    
    // Build query
    let query = {};
    
    // Filter by action type
    if (action && action !== 'all') {
      query.action = action;
    }
    
    // Filter by user
    if (userId && userId !== 'all') {
      query.user = userId;
    }
    
    // Filter by date range
    if (dateRange && dateRange !== 'all') {
      const now = new Date();
      let startDate = new Date();
      
      switch (dateRange) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'yesterday':
          startDate.setDate(startDate.getDate() - 1);
          startDate.setHours(0, 0, 0, 0);
          const endDate = new Date(startDate);
          endDate.setDate(endDate.getDate() + 1);
          query.createdAt = { $gte: startDate, $lt: endDate };
          break;
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setDate(startDate.getDate() - 30);
          break;
      }
      
      if (dateRange !== 'yesterday') {
        query.createdAt = { $gte: startDate };
      }
    }
    
    // Search in details
    if (search) {
      query.$or = [
        { details: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { ipAddress: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get logs with pagination
    const logs = await Log.find(query)
      .sort({ createdAt: -1 })
      .limit(100); // Limit to recent 100 logs
    
    res.json(logs);
  } catch (err) {
    console.error('Error fetching logs:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get log statistics (admin only)
router.get('/stats', auth, requireAdmin, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const stats = {
      total: await Log.countDocuments(),
      today: await Log.countDocuments({ createdAt: { $gte: today } }),
      users: await Log.countDocuments({ action: { $regex: /^user_/ } }),
      foods: await Log.countDocuments({ action: { $regex: /^food_/ } }),
      orders: await Log.countDocuments({ action: { $regex: /^order_/ } })
    };
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;