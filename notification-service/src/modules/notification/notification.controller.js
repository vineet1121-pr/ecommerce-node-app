import * as notificationService from "./notification.service.js";
import { success, successWithPagination } from "../../utils/response.js";

export const createNotification = async (req, res, next) => {
  try {
    const notification = await notificationService.createNotification(req.body);
    return success(res, "Notification created successfully", notification, 201);
  } catch (error) {
    next(error);
  }
};

export const getUserNotifications = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user?.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await notificationService.getUserNotifications(userId, page, limit);
    return successWithPagination(res, "Notifications fetched successfully", result.notifications, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    next(error);
  }
};

export const getNotificationById = async (req, res, next) => {
  try {
    const notification = await notificationService.getNotificationById(req.params.id);
    return success(res, "Notification fetched successfully", notification);
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    return success(res, "Notification marked as read", notification);
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const result = await notificationService.markAllAsRead(userId);
    return success(res, result.message);
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const result = await notificationService.getUnreadCount(userId);
    return success(res, "Unread count fetched", result);
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    await notificationService.deleteNotification(req.params.id);
    return success(res, "Notification deleted successfully");
  } catch (error) {
    next(error);
  }
};
