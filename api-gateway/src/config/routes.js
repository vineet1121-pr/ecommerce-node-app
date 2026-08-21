import config from "../config/index.js";

const routes = [
  { path: "/api/v1/auth", service: config.services.user, requiresAuth: false },
  { path: "/api/v1/users", service: config.services.user, requiresAuth: false },
  { path: "/api/v1/products", service: config.services.product, requiresAuth: false },
  { path: "/api/v1/categories", service: config.services.product, requiresAuth: false },
  { path: "/api/v1/cart", service: config.services.cart, requiresAuth: true },
  { path: "/api/v1/orders", service: config.services.order, requiresAuth: false },
  { path: "/api/v1/payments", service: config.services.payment, requiresAuth: false },
  { path: "/api/v1/inventory", service: config.services.inventory, requiresAuth: false },
  { path: "/api/v1/notifications", service: config.services.notification, requiresAuth: false },
];

export default routes;
