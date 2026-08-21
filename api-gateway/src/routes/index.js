import { Router } from "express";
import createClient from "../clients/http.js";
import config from "../config/index.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

const proxy = (serviceName) => {
  return async (req, res) => {
    try {
      const client = createClient(config.services[serviceName]);
      const url = req.path.replace(/^\/api\/v1/, "");
      const headers = { ...req.headers };
      delete headers.host;

      const response = await client({
        method: req.method,
        url,
        data: req.body,
        params: req.query,
        headers,
      });

      res.status(response.status).json(response.data);
    } catch (err) {
      const status = err.status || 500;
      const data = err.data || { success: false, message: "Internal gateway error", errorCode: "GATEWAY_ERROR" };
      res.status(status).json(data);
    }
  };
};

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API Gateway is healthy",
    data: { service: "API Gateway", status: "healthy", timestamp: new Date().toISOString() },
  });
});

router.get("/api/v1/auth/me", authenticate, proxy("user"));
router.post("/api/v1/auth/register", proxy("user", "/api/v1"));
router.post("/api/v1/auth/login", proxy("user", "/api/v1"));
router.post("/api/v1/auth/refresh-token", proxy("user", "/api/v1"));
router.post("/api/v1/auth/logout", authenticate, proxy("user", "/api/v1"));
router.put("/api/v1/auth/me", authenticate, proxy("user", "/api/v1"));
router.put("/api/v1/auth/me/change-password", authenticate, proxy("user", "/api/v1"));
router.post("/api/v1/auth/me/addresses", authenticate, proxy("user", "/api/v1"));
router.get("/api/v1/auth/me/addresses", authenticate, proxy("user", "/api/v1"));
router.put("/api/v1/auth/me/addresses/:addressId", authenticate, proxy("user", "/api/v1"));
router.delete("/api/v1/auth/me/addresses/:addressId", authenticate, proxy("user", "/api/v1"));
router.put("/api/v1/auth/me/addresses/:addressId/default", authenticate, proxy("user", "/api/v1"));

router.get("/api/v1/auth/admin/users", authenticate, authorize("admin"), proxy("user"));
router.get("/api/v1/auth/admin/users/:id", authenticate, authorize("admin"), proxy("user"));
router.put("/api/v1/auth/admin/users/:id/toggle-status", authenticate, authorize("admin"), proxy("user"));

router.get("/api/v1/products", proxy("product"));
router.get("/api/v1/products/search", proxy("product"));
router.post("/api/v1/products/by-ids", proxy("product"));
router.get("/api/v1/products/slug/:slug", proxy("product"));
router.get("/api/v1/products/:id", proxy("product"));
router.post("/api/v1/products", authenticate, authorize("admin"), proxy("product"));
router.put("/api/v1/products/:id", authenticate, authorize("admin"), proxy("product"));
router.delete("/api/v1/products/:id", authenticate, authorize("admin"), proxy("product"));
router.put("/api/v1/products/:id/toggle-status", authenticate, authorize("admin"), proxy("product"));

router.get("/api/v1/categories", proxy("product"));
router.get("/api/v1/categories/:id", proxy("product"));
router.post("/api/v1/categories", authenticate, authorize("admin"), proxy("product"));
router.put("/api/v1/categories/:id", authenticate, authorize("admin"), proxy("product"));
router.delete("/api/v1/categories/:id", authenticate, authorize("admin"), proxy("product"));

router.get("/api/v1/cart", authenticate, proxy("cart"));
router.post("/api/v1/cart/items", authenticate, proxy("cart"));
router.put("/api/v1/cart/items/:productId", authenticate, proxy("cart"));
router.delete("/api/v1/cart/items/:productId", authenticate, proxy("cart"));
router.delete("/api/v1/cart", authenticate, proxy("cart"));

router.post("/api/v1/orders", authenticate, proxy("order"));
router.get("/api/v1/orders/my", authenticate, proxy("order"));
router.get("/api/v1/orders/number/:orderNumber", authenticate, proxy("order"));
router.get("/api/v1/orders/:id", authenticate, proxy("order"));
router.post("/api/v1/orders/:id/cancel", authenticate, proxy("order"));
router.get("/api/v1/admin/orders", authenticate, authorize("admin"), proxy("order"));
router.put("/api/v1/admin/orders/:id/status", authenticate, authorize("admin"), proxy("order"));
router.get("/api/v1/admin/orders/:id", authenticate, authorize("admin"), proxy("order"));

router.post("/api/v1/payments", authenticate, proxy("payment"));
router.get("/api/v1/payments/:id", authenticate, proxy("payment"));
router.get("/api/v1/payments/:id/status", authenticate, proxy("payment"));
router.post("/api/v1/payments/:id/simulate", authenticate, proxy("payment"));
router.post("/api/v1/payments/:id/refund", authenticate, authorize("admin"), proxy("payment"));
router.get("/api/v1/payments/order/:orderId", authenticate, proxy("payment"));
router.get("/api/v1/admin/payments", authenticate, authorize("admin"), proxy("payment"));

router.get("/api/v1/inventory/admin/inventory", authenticate, authorize("admin"), proxy("inventory"));
router.post("/api/v1/inventory/admin/inventory", authenticate, authorize("admin"), proxy("inventory"));
router.put("/api/v1/inventory/admin/inventory/:productId/stock", authenticate, authorize("admin"), proxy("inventory"));
router.post("/api/v1/inventory/admin/inventory/:productId/increase", authenticate, authorize("admin"), proxy("inventory"));
router.post("/api/v1/inventory/admin/inventory/:productId/decrease", authenticate, authorize("admin"), proxy("inventory"));
router.post("/api/v1/inventory/admin/inventory/:productId/adjust", authenticate, authorize("admin"), proxy("inventory"));
router.get("/api/v1/inventory/:productId", proxy("inventory"));
router.get("/api/v1/inventory/:productId/availability", proxy("inventory"));
router.post("/api/v1/inventory/reserve", authenticate, proxy("inventory"));
router.post("/api/v1/inventory/release", authenticate, proxy("inventory"));
router.post("/api/v1/inventory/fulfill", authenticate, proxy("inventory"));

router.get("/api/v1/notifications/my", authenticate, proxy("notification"));
router.get("/api/v1/notifications/my/unread-count", authenticate, proxy("notification"));
router.put("/api/v1/notifications/my/read-all", authenticate, proxy("notification"));
router.get("/api/v1/notifications/user/:userId", proxy("notification"));
router.get("/api/v1/notifications/:id", proxy("notification"));
router.put("/api/v1/notifications/:id/read", proxy("notification"));
router.delete("/api/v1/notifications/:id", proxy("notification"));
router.post("/api/v1/notifications", proxy("notification"));

export default router;
