import { Router } from "express";
import * as authController from "./auth.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  updateAddressSchema,
  refreshTokenSchema,
} from "./auth.validator.js";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh-token", validate(refreshTokenSchema), authController.refreshAccessToken);
router.post("/logout", authenticate, authController.logout);

router.get("/me", authenticate, authController.getMe);
router.put("/me", authenticate, validate(updateProfileSchema), authController.updateProfile);
router.put("/me/change-password", authenticate, validate(changePasswordSchema), authController.changePassword);

router.post("/me/addresses", authenticate, validate(addressSchema), authController.addAddress);
router.get("/me/addresses", authenticate, authController.getAddresses);
router.put("/me/addresses/:addressId", authenticate, validate(updateAddressSchema), authController.updateAddress);
router.delete("/me/addresses/:addressId", authenticate, authController.deleteAddress);
router.put("/me/addresses/:addressId/default", authenticate, authController.setDefaultAddress);

router.get("/admin/users", authenticate, authorize("admin"), authController.getAllUsers);
router.get("/admin/users/:id", authenticate, authorize("admin"), authController.getUserById);
router.put("/admin/users/:id/toggle-status", authenticate, authorize("admin"), authController.toggleUserStatus);

export default router;
