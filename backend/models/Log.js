const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: [
      'user_registered', 'user_logged_in', 'user_updated', 
      'food_created', 'food_updated', 'food_deleted',
      'order_created', 'order_status_updated', 'order_cancelled',
      'admin_action', 'system_event'
    ]
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  userName: {
    type: String
  },
  userRole: {
    type: String
  },
  targetId: {
    type: String // ID of affected item (food, order, user)
  },
  targetType: {
    type: String,
    enum: ['user', 'food', 'order', 'system']
  },
  details: {
    type: String
  },
  ipAddress: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Log', logSchema);