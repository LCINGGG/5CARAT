const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Food = require('../models/Food');
const User = require('../models/User'); // ADD THIS LINE
const logger = require('../middleware/logger');

// Create new order
router.post('/', async (req, res) => {
  try {
    const { items, paymentMethod, deliveryAddress, specialInstructions } = req.body;
    
    // FIX: Get user from headers instead of req.user
    const userHeader = req.headers['x-user-data'];
    if (!userHeader) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const userData = JSON.parse(userHeader);
    console.log('User data from header:', userData); // For debugging
    
    // Get full user info from database
    const dbUser = await User.findById(userData.id);
    if (!dbUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Validate items and calculate total
    let subtotal = 0;
    const orderItems = [];
    
    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (!food || !food.isAvailable || food.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Item "${food?.name || item.foodId}" is unavailable or out of stock` 
        });
      }
      
      const itemTotal = food.price * item.quantity;
      subtotal += itemTotal;
      
      orderItems.push({
        food: food._id,
        name: food.name,
        quantity: item.quantity,
        price: food.price
      });
      
      // Reduce stock
      food.stock -= item.quantity;
      await food.save();
    }
    
    // Calculate tax and total (example: 10% tax)
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    const order = new Order({
      user: userData.id, // CHANGED: from req.user.id to userData.id
      userName: userData.name, // CHANGED: from req.user.name
      userEmail: userData.email, // CHANGED: from req.user.email
      userPhone: dbUser.number || 'N/A', // CHANGED: Get from dbUser
      items: orderItems,
      subtotal,
      tax,
      total,
      paymentMethod: paymentMethod || 'cash',
      deliveryAddress: deliveryAddress || dbUser.address || 'Address not provided', // CHANGED
      specialInstructions: specialInstructions || '',
      status: 'pending'
    });

    const newOrder = await order.save();
    
    // Log the action
    if (userData && req.ip) {
      await logger.orderCreated({
        id: userData.id,
        username: userData.username,
        name: userData.name
      }, newOrder, req.ip);
    }
    
    res.status(201).json({
      message: 'Order placed successfully',
      order: newOrder
    });
  } catch (err) {
    console.error('Order error:', err);
    res.status(400).json({ message: err.message });
  }
});

// Get user's orders
router.get('/my-orders', async (req, res) => {
  try {
    // FIX: Get user from headers
    const userHeader = req.headers['x-user-data'];
    if (!userHeader) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const userData = JSON.parse(userHeader);
    
    const orders = await Order.find({ user: userData.id }) // CHANGED: from req.user.id
      .sort({ createdAt: -1 })
      .populate('items.food', 'name image');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all orders (admin only)
router.get('/all', async (req, res) => {
  try {
    // FIX: Get user from headers and check admin role
    const userHeader = req.headers['x-user-data'];
    if (!userHeader) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const userData = JSON.parse(userHeader);
    
    // Check if user is admin
    const dbUser = await User.findById(userData.id);
    if (!dbUser || dbUser.user_role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('user', 'username email')
      .populate('items.food', 'name image');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (admin only)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'preparing', 'out_for_delivery', 'completed', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    // FIX: Get user from headers and check admin role
    const userHeader = req.headers['x-user-data'];
    if (!userHeader) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const userData = JSON.parse(userHeader);
    
    // Check if user is admin
    const dbUser = await User.findById(userData.id);
    if (!dbUser || dbUser.user_role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    const oldStatus = order.status;
    order.status = status;
    order.updatedAt = Date.now();
    
    const updatedOrder = await order.save();
    
    // Log the action
    if (userData && req.ip) {
      await logger.orderStatusUpdated({
        id: userData.id,
        username: userData.username,
        name: userData.name
      }, updatedOrder, oldStatus, status, req.ip);
    }
    
    res.json({
      message: 'Order status updated',
      order: updatedOrder
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;