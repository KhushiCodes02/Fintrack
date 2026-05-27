const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('User not found'));
      }
      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.userId}`);

    socket.join(`user:${socket.userId}`);

    socket.on('join', (room) => {
      socket.join(room);
    });

    socket.on('leave', (room) => {
      socket.leave(room);
    });

    socket.on('notification:read', (notificationId) => {
      io.to(`user:${socket.userId}`).emit('notification:updated', { notificationId });
    });

    socket.on('transaction:created', (data) => {
      io.to(`user:${socket.userId}`).emit('transaction:updated', data);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.userId}`);
    });
  });

  return io;
};

const emitToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data);
};

const emitNotification = (io, userId, notification) => {
  emitToUser(io, userId, 'notification:new', notification);
};

module.exports = { setupSocket, emitToUser, emitNotification };
