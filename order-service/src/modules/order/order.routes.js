import { Router } from "express";
import * as orderController from "./order.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import Joi from "joi";

const addressSchema = Joi.object({
  fullName: Joi.string().required(),
  phone: Joi.string().required(),
  street: Joi.string().required(),
  city: Joi.string().required(),
  state: Joi.string().required(),
  zipCode: Joi.string().required(),
  country: Joi.string().default("US"),
});

const createOrderSchema = Joi.object({
  shippingAddress: addressSchema.required(),
  paymentSucceed: Joi.boolean().default(true),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid("confirmed", "processing", "shipped", "delivered", "cancelled").required(),
});

const router = Router();

router.post("/orders", authenticate, validate(createOrderSchema), orderController.createOrder);
router.get("/orders/my", authenticate, orderController.getUserOrders);
router.get("/orders/:id", authenticate, orderController.getOrderById);
router.get("/orders/number/:orderNumber", authenticate, orderController.getOrderByNumber);
router.post("/orders/:id/cancel", authenticate, orderController.cancelOrder);

router.get("/admin/orders", authenticate, authorize("admin"), orderController.getAllOrders);
router.put("/admin/orders/:id/status", authenticate, authorize("admin"), validate(updateStatusSchema), orderController.updateOrderStatus);
router.get("/admin/orders/:id", authenticate, authorize("admin"), orderController.getOrderById);

export default router;
