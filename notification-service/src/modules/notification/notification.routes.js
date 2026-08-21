import { Router } from "express";
import * as notificationController from "./notification.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import Joi from "joi";

const createNotificationSchema = Joi.object({
  userId: Joi.string().required(),
  type: Joi.string().valid(
    "ORDER_CREATED", "PAYMENT_SUCCESS", "PAYMENT_FAILED",
    "ORDER_CONFIRMED", "ORDER_SHIPPED", "ORDER_DELIVERED", "ORDER_CANCELLED"
  ).required(),
  title: Joi.string().max(200).required(),
  message: Joi.string().max(1000).required(),
  orderId: Joi.string().allow(null),
  metadata: Joi.object(),
});

const router = Router();

router.post("/notifications", validate(createNotificationSchema), notificationController.createNotification);

router.get("/notifications/user/:userId", notificationController.getUserNotifications);

router.get("/notifications/my", authenticate, notificationController.getUserNotifications);
router.get("/notifications/my/unread-count", authenticate, notificationController.getUnreadCount);
router.put("/notifications/my/read-all", authenticate, notificationController.markAllAsRead);

router.get("/notifications/:id", notificationController.getNotificationById);
router.put("/notifications/:id/read", notificationController.markAsRead);
router.delete("/notifications/:id", notificationController.deleteNotification);

export default router;
