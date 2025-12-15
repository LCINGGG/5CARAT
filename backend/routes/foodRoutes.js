const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const logger = require('../middleware/logger');
const { auth, requireAdmin } = require('../middleware/auth'); // ADDED

// Get all foods (public - for menu)
router.get('/', async (req, res) => {
  try {
    const foods = await Food.find({ isAvailable: true })
      .populate('createdBy', 'username')
      .sort({ category: 1, name: 1 });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all foods for admin (including unavailable)
router.get('/admin/all', auth, requireAdmin, async (req, res) => { // ADDED
  try {
    const foods = await Food.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single food
router.get('/:id', async (req, res) => {
  try {
    const food = await Food.findById(req.params.id).populate('createdBy', 'username');
    if (!food) {
      return res.status(404).json({ message: 'Food not found' });
    }
    res.json(food);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create food (admin only)
router.post('/', auth, requireAdmin, async (req, res) => { // ADDED auth, requireAdmin
  try {
    const { name, category, price, stock, description, image, isAvailable } = req.body;
    
    const food = new Food({
      name,
      category,
      price,
      stock,
      description,
      image,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      createdBy: req.user.id // From auth middleware
    });

    const newFood = await food.save();
    
    // Log the action
    if (req.user && req.ip) {
      await logger.foodCreated(req.user, newFood, req.ip);
    }
    
    res.status(201).json({
      message: 'Food item created successfully',
      food: newFood
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update food (admin only)
router.put('/:id', auth, requireAdmin, async (req, res) => { // ADDED auth, requireAdmin
  try {
    const { name, category, price, stock, description, image, isAvailable } = req.body;
    
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food not found' });
    }

    food.name = name || food.name;
    food.category = category || food.category;
    food.price = price || food.price;
    food.stock = stock !== undefined ? stock : food.stock;
    food.description = description !== undefined ? description : food.description;
    food.image = image !== undefined ? image : food.image;
    food.isAvailable = isAvailable !== undefined ? isAvailable : food.isAvailable;
    food.updatedAt = Date.now();

    const updatedFood = await food.save();
    
    // Log the action
    if (req.user && req.ip) {
      await logger.foodUpdated(req.user, updatedFood, req.ip);
    }
    
    res.json({
      message: 'Food updated successfully',
      food: updatedFood
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete food (admin only)
router.delete('/:id', auth, requireAdmin, async (req, res) => { // ADDED auth, requireAdmin
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food not found' });
    }

    await food.deleteOne();
    
    // Log the action (you'd need to add this to logger)
    
    res.json({ message: 'Food deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;