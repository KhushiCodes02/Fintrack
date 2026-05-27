const Notification = require('../models/Notification');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res, next) => {
  try {
    const { isRead, limit = 50 } = req.query;
    const query = { user: req.userId, isArchived: false };
    if (isRead !== undefined) query.isRead = isRead === 'true';

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(query).sort({ createdAt: -1 }).limit(parseInt(limit)),
      Notification.getUnreadCount(req.userId),
    ]);

    ApiResponse.success('Notifications retrieved', { notifications, unreadCount }).send(res);
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { isRead: true },
      { new: true }
    );
    if (!notification) throw ApiError.notFound('Notification not found');
    ApiResponse.success('Notification marked as read', notification).send(res);
  } catch (error) {
    next(error);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.userId, isRead: false },
      { isRead: true }
    );
    ApiResponse.success('All notifications marked as read').send(res);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!notification) throw ApiError.notFound('Notification not found');
    ApiResponse.success('Notification deleted').send(res);
  } catch (error) {
    next(error);
  }
};

exports.archive = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { isArchived: true },
      { new: true }
    );
    if (!notification) throw ApiError.notFound('Notification not found');
    ApiResponse.success('Notification archived', notification).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.getUnreadCount(req.userId);
    ApiResponse.success('Unread count retrieved', { count }).send(res);
  } catch (error) {
    next(error);
  }
};
