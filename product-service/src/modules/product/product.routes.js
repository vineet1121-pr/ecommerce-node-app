import { Router } from "express";
import * as productController from "./product.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { createProductSchema, updateProductSchema } from "./product.validator.js";

const router = Router();

router.get("/", productController.getProducts);
router.get("/search", productController.getProducts);
router.post("/by-ids", productController.getProductsByIds);
router.get("/slug/:slug", productController.getProductBySlug);
router.get("/:id", productController.getProductById);

router.post("/", authenticate, authorize("admin"), validate(createProductSchema), productController.createProduct);
router.put("/:id", authenticate, authorize("admin"), validate(updateProductSchema), productController.updateProduct);
router.delete("/:id", authenticate, authorize("admin"), productController.deleteProduct);
router.put("/:id/toggle-status", authenticate, authorize("admin"), productController.toggleProductStatus);

export default router;
