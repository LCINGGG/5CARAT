// backend/createSampleFoods.js
const mongoose = require('mongoose');
require('dotenv').config();

const Food = require('./models/Food');
const User = require('./models/User');

async function createSampleFoods() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/newresto_mem_v1');
    console.log('Connected to database');
    
    // Get admin user
    const admin = await User.findOne({ user_role: 'admin' });
    if (!admin) {
      console.log('❌ No admin user found. Create admin first.');
      process.exit(1);
    }
    
    console.log(`Found admin: ${admin.username}`);
    
    const sampleFoods = [
      {
        name: "Classic Burger",
        category: "main_dish",
        price: 12.99,
        stock: 20,
        description: "Juicy beef patty with lettuce, tomato, and special sauce",
        image: "",
        isAvailable: true,
        createdBy: admin._id
      },
      {
        name: "French Fries",
        category: "side_dish",
        price: 4.99,
        stock: 30,
        description: "Crispy golden fries with a pinch of salt",
        image: "",
        isAvailable: true,
        createdBy: admin._id
      },
      {
        name: "Chocolate Cake",
        category: "dessert",
        price: 6.99,
        stock: 15,
        description: "Rich chocolate cake with creamy frosting",
        image: "",
        isAvailable: true,
        createdBy: admin._id
      },
      {
        name: "Iced Tea",
        category: "drink",
        price: 2.99,
        stock: 50,
        description: "Refreshing iced tea with lemon",
        image: "",
        isAvailable: true,
        createdBy: admin._id
      }
    ];
    
    // Clear existing foods (optional)
    await Food.deleteMany({});
    console.log('Cleared existing foods');
    
    // Create new foods
    for (const foodData of sampleFoods) {
      const food = new Food(foodData);
      await food.save();
      console.log(`✅ Created: ${food.name} - ₱${food.price}`);
    }
    
    console.log('\n🎉 Sample foods created successfully!');
    console.log('Run your app and go to /menu to see them.');
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

createSampleFoods();