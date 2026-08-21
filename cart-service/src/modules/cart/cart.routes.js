import { Router } from "express";
import * as cartController from "./cart.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import Joi from "joi";

const addItemSchema = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).default(1),
});

const updateQuantitySchema = Joi.object({
  quantity: Joi.number().integer().min(1).required(),
});

const router = Router();

router.use(authenticate);

router.get("/", cartController.getCart);
router.post("/items", validate(addItemSchema), cartController.addItem);
router.put("/items/:productId", validate(updateQuantitySchema), cartController.updateItemQuantity);
router.delete("/items/:productId", cartController.removeItem);
router.delete("/", cartController.clearCart);

export default router;
