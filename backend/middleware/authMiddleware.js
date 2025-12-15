const jwt = require('jsonwebtoken'); // We'll add JWT later, but for now...

// Simple admin check (using localStorage data for now)
const requireAdmin = (req, res, next) => {
  // In a real app, you'd get this from JWT token
  const userRole = req.headers['x-user-role']; // We'll send this from frontend
  
  if (userRole !== 'admin') {
    return res.status(403).json({ 
      message: 'Access denied. Admin privileges required.' 
    });
  }
  
  next();
};

module.exports = { requireAdmin };