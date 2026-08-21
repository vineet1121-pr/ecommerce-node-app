import { Router } from "express";
import * as paymentController from "./payment.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import Joi from "joi";

const createPaymentSchema = Joi.object({
  orderId: Joi.string().required(),
  userId: Joi.string().required(),
  amount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().length(3).default("USD"),
  paymentMethod: Joi.string().default("simulated_card"),
  idempotencyKey: Joi.string().max(100),
  metadata: Joi.object(),
});

const simulateSchema = Joi.object({
  succeed: Joi.boolean().default(true),
});

const refundSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  reason: Joi.string().max(500).allow("", null),
});

const router = Router();

router.post("/payments", authenticate, validate(createPaymentSchema), paymentController.createPayment);
router.post("/payments/:id/simulate", authenticate, validate(simulateSchema), paymentController.simulatePayment);
router.get("/payments/:id", authenticate, paymentController.getPayment);
router.get("/payments/:id/status", authenticate, paymentController.getPaymentStatus);
router.post("/payments/:id/refund", authenticate, authorize("admin"), validate(refundSchema), paymentController.refundPayment);

router.get("/payments/order/:orderId", authenticate, paymentController.getOrderPayments);
router.get("/payments/user/:userId", authenticate, paymentController.getUserPayments);

router.get("/admin/payments", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const { Payment } = await import("../../models/index.js");
    const { Sequelize } = await import("sequelize");
    const offset = (page - 1) * limit;
    const { rows: payments, count: total } = await Payment.findAndCountAll({
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });
    return res.status(200).json({
      success: true,
      message: "Payments fetched successfully",
      data: payments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
