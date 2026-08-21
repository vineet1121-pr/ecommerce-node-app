import { Router } from "express";
import * as categoryController from "./category.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../product/product.validator.js";

const router = Router();

router.get("/", categoryController.getCategories);
router.get("/:id", categoryController.getCategoryById);
router.post("/", authenticate, authorize("admin"), validate(createCategorySchema), categoryController.createCategory);
router.put("/:id", authenticate, authorize("admin"), validate(updateCategorySchema), categoryController.updateCategory);
router.delete("/:id", authenticate, authorize("admin"), categoryController.deleteCategory);

export default router;
