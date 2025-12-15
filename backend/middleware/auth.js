const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // For now, get user from localStorage data sent in headers
    const userData = req.headers['x-user-data'];
    if (!userData) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const user = JSON.parse(userData);
    const dbUser = await User.findById(user.id);
    
    if (!dbUser) {
      return res.status(401).json({ message: 'User not found' });
    }
    
    req.user = {
      id: dbUser._id,
      name: `${dbUser.first_name} ${dbUser.last_name}`,
      email: dbUser.email,
      username: dbUser.username,
      phone: dbUser.number,
      address: dbUser.address,
      role: dbUser.user_role
    };
    
    next();
  } catch (err) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = { auth, requireAdmin };