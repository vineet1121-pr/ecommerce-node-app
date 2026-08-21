import Notification from "../../models/index.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

export const createNotification = async (data) => {
  const notification = await Notification.create(data);
  console.log(`[Notification] ${data.type} for user ${data.userId}: ${data.title}`);
  return notification;
};

export const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [notifications, total] = await Promise.all([
    Notification.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ userId }),
  ]);
  return { notifications, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getNotificationById = async (id) => {
  const notification = await Notification.findById(id);
  if (!notification) throw new AppError("Notification not found", 404, ERROR_CODES.NOT_FOUND);
  return notification;
};

export const markAsRead = async (id) => {
  const notification = await Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
  if (!notification) throw new AppError("Notification not found", 404, ERROR_CODES.NOT_FOUND);
  return notification;
};

export const markAllAsRead = async (userId) => {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  return { message: "All notifications marked as read" };
};

export const getUnreadCount = async (userId) => {
  const count = await Notification.countDocuments({ userId, isRead: false });
  return { count };
};

export const deleteNotification = async (id) => {
  const notification = await Notification.findByIdAndDelete(id);
  if (!notification) throw new AppError("Notification not found", 404, ERROR_CODES.NOT_FOUND);
};

export const getNotificationsByType = async (userId, type, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [notifications, total] = await Promise.all([
    Notification.find({ userId, type }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ userId, type }),
  ]);
  return { notifications, total, page, limit, totalPages: Math.ceil(total / limit) };
};
