import { Router } from "express";
import * as inventoryController from "./inventory.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { errorHandler } from "../../middlewares/error.middleware.js";
import Joi from "joi";

const createInventorySchema = Joi.object({
  productId: Joi.string().required(),
  productName: Joi.string().required(),
  sku: Joi.string().allow("", null),
  quantity: Joi.number().integer().min(0).required(),
  lowStockThreshold: Joi.number().integer().min(0).default(10),
});

const updateStockSchema = Joi.object({
  quantity: Joi.number().integer().min(0).required(),
});

const quantitySchema = Joi.object({
  quantity: Joi.number().integer().min(1).required(),
});

const reserveSchema = Joi.object({
  productId: Joi.string().required(),
  orderId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required(),
});

const adjustSchema = Joi.object({
  adjustment: Joi.number().integer().required(),
  reason: Joi.string().allow("", null),
});

const router = Router();

router.get("/admin/inventory", authenticate, authorize("admin"), inventoryController.getAllInventory);
router.post("/admin/inventory", authenticate, authorize("admin"), validate(createInventorySchema), inventoryController.createInventory);
router.put("/admin/inventory/:productId/stock", authenticate, authorize("admin"), validate(updateStockSchema), inventoryController.updateStock);
router.post("/admin/inventory/:productId/increase", authenticate, authorize("admin"), validate(quantitySchema), inventoryController.increaseStock);
router.post("/admin/inventory/:productId/decrease", authenticate, authorize("admin"), validate(quantitySchema), inventoryController.decreaseStock);
router.post("/admin/inventory/:productId/adjust", authenticate, authorize("admin"), validate(adjustSchema), inventoryController.adjustStock);

router.get("/inventory/:productId", inventoryController.getInventory);
router.get("/inventory/:productId/availability", inventoryController.checkAvailability);

router.post("/inventory/reserve", authenticate, validate(reserveSchema), inventoryController.reserveStock);
router.post("/inventory/release", authenticate, inventoryController.releaseStock);
router.post("/inventory/fulfill", authenticate, inventoryController.fulfillReservation);

router.use(errorHandler);

export default router;
