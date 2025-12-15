const Log = require('../models/Log');

const createLog = async (data) => {
  try {
    await Log.create(data);
  } catch (err) {
    console.error('Failed to create log:', err);
  }
};

const logger = {
  // User actions
  userRegistered: async (user, ip) => {
    await createLog({
      action: 'user_registered',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: user._id,
      targetType: 'user',
      details: `User ${user.username} registered`,
      ipAddress: ip
    });
  },

  userLoggedIn: async (user, ip) => {
    await createLog({
      action: 'user_logged_in',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: user._id,
      targetType: 'user',
      details: `User ${user.username} logged in`,
      ipAddress: ip
    });
  },

  // Add this to your logger.js file:
  userUpdated: async (user, updatedUser, ip) => {
    await createLog({
      action: 'user_updated',
      user: user.id,
      userName: user.username,
      userRole: user.role,
      targetId: updatedUser._id,
      targetType: 'user',
      details: `User ${updatedUser.username} profile updated by ${user.username}`,
      ipAddress: ip
    });
  },

  adminAction: async (user, action, target, ip) => {
    await createLog({
      action: 'admin_action',
      user: user.id,
      userName: user.username,
      userRole: user.role,
      targetId: target._id,
      targetType: target.type,
      details: action,
      ipAddress: ip
    });
  },

  // Food actions
  foodCreated: async (user, food, ip) => {
    await createLog({
      action: 'food_created',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: food._id,
      targetType: 'food',
      details: `Food "${food.name}" created by ${user.username}`,
      ipAddress: ip
    });
  },

  foodUpdated: async (user, food, ip) => {
    await createLog({
      action: 'food_updated',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: food._id,
      targetType: 'food',
      details: `Food "${food.name}" updated by ${user.username}`,
      ipAddress: ip
    });
  },

  // Order actions
  orderCreated: async (user, order, ip) => {
    await createLog({
      action: 'order_created',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: order._id,
      targetType: 'order',
      details: `Order #${order._id} placed by ${user.username}`,
      ipAddress: ip
    });
  },

  orderStatusUpdated: async (user, order, oldStatus, newStatus, ip) => {
    await createLog({
      action: 'order_status_updated',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: order._id,
      targetType: 'order',
      details: `Order #${order._id} status changed from ${oldStatus} to ${newStatus} by ${user.username}`,
      ipAddress: ip
    });
  },

  // Admin actions
  adminAction: async (user, action, target, ip) => {
    await createLog({
      action: 'admin_action',
      user: user._id,
      userName: user.username,
      userRole: user.user_role,
      targetId: target._id || target,
      targetType: target.type || 'system',
      details: `Admin action: ${action} by ${user.username}`,
      ipAddress: ip
    });
  }
};

module.exports = logger;