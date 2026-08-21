import { v4 as uuidv4 } from "uuid";
import { Order, OrderItem } from "../../models/index.js";
import * as serviceClient from "../../clients/service.client.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

const generateOrderNumber = () => {
  return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
};

export const createOrder = async (userId, shippingAddress, token, paymentSucceed = true) => {
  const cart = await serviceClient.getCart(userId, token);

  if (!cart.items || cart.items.length === 0) {
    throw new AppError("Cart is empty", 400, ERROR_CODES.CART_EMPTY);
  }

  const orderNumber = generateOrderNumber();
  const orderId = uuidv4();

  const orderItems = cart.items.map((item) => ({
    orderId,
    productId: item.productId,
    productName: item.productName,
    productImage: item.productImage,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: parseFloat(item.price),
    totalPrice: parseFloat(item.price) * item.quantity,
  }));

  const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = parseFloat((subtotal + tax + shipping).toFixed(2));

  const order = await Order.create({
    id: orderId,
    userId,
    orderNumber,
    status: "pending",
    paymentStatus: "pending",
    subtotal,
    tax,
    shipping,
    discount: 0,
    total,
    shippingAddress,
    billingAddress: shippingAddress,
  });

  await OrderItem.bulkCreate(orderItems);

  try {
    for (const item of orderItems) {
      await serviceClient.reserveInventory(item.productId, orderId, item.quantity, token);
    }
  } catch (error) {
    await order.update({ status: "cancelled", paymentStatus: "failed" });
    throw new AppError("Inventory reservation failed", 400, ERROR_CODES.INSUFFICIENT_STOCK);
  }

  try {
    const payment = await serviceClient.createPayment({
      orderId,
      userId,
      amount: total,
      currency: "USD",
      idempotencyKey: `order_${orderId}`,
    }, token);

    const processedPayment = await serviceClient.simulatePayment(payment.id, paymentSucceed, token);

    if (processedPayment.status === "completed") {
      await order.update({ status: "confirmed", paymentStatus: "paid", paymentId: processedPayment.id });
      await serviceClient.sendNotification({
        userId,
        type: "ORDER_CREATED",
        title: "Order Confirmed",
        message: `Your order ${orderNumber} has been confirmed. Total: $${total}`,
        orderId,
      }, token);
    } else {
      await order.update({ status: "pending", paymentStatus: "failed" });
      for (const item of orderItems) {
        try {
          await serviceClient.releaseInventory(item.productId, orderId, item.quantity, token);
        } catch (e) {
          console.error("Inventory release failed:", e.message);
        }
      }
      await serviceClient.sendNotification({
        userId,
        type: "PAYMENT_FAILED",
        title: "Payment Failed",
        message: `Payment for order ${orderNumber} has failed. Please try again.`,
        orderId,
      }, token);
    }
  } catch (error) {
    await order.update({ status: "cancelled", paymentStatus: "failed" });
    for (const item of orderItems) {
      try {
        await serviceClient.releaseInventory(item.productId, orderId, item.quantity, token);
      } catch (e) {
        console.error("Inventory release failed:", e.message);
      }
    }
  }

  const fullOrder = await getOrderById(orderId);
  await serviceClient.clearCart(userId, token);

  return fullOrder;
};

export const getOrderById = async (orderId) => {
  const order = await Order.findByPk(orderId, {
    include: [{ model: OrderItem, as: "items" }],
  });
  if (!order) throw new AppError("Order not found", 404, ERROR_CODES.ORDER_NOT_FOUND);
  return order;
};

export const getOrderByNumber = async (orderNumber) => {
  const order = await Order.findOne({
    where: { orderNumber },
    include: [{ model: OrderItem, as: "items" }],
  });
  if (!order) throw new AppError("Order not found", 404, ERROR_CODES.ORDER_NOT_FOUND);
  return order;
};

export const getUserOrders = async (userId, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  const { rows: orders, count: total } = await Order.findAndCountAll({
    where: { userId },
    include: [{ model: OrderItem, as: "items", attributes: ["id", "productName", "quantity", "unitPrice", "totalPrice", "productImage"] }],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getAllOrders = async (page = 1, limit = 20, filters = {}) => {
  const { status, paymentStatus, userId } = filters;
  const where = {};
  if (status) where.status = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (userId) where.userId = userId;

  const offset = (page - 1) * limit;
  const { rows: orders, count: total } = await Order.findAndCountAll({
    where,
    include: [{ model: OrderItem, as: "items", attributes: ["id", "productName", "quantity", "unitPrice", "totalPrice"] }],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const updateOrderStatus = async (orderId, status, token) => {
  const order = await Order.findByPk(orderId);
  if (!order) throw new AppError("Order not found", 404, ERROR_CODES.ORDER_NOT_FOUND);

  const validTransitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw new AppError(`Cannot transition from ${order.status} to ${status}`, 400, ERROR_CODES.BAD_REQUEST);
  }

  await order.update({ status });

  const notificationTypes = {
    confirmed: "ORDER_CONFIRMED",
    shipped: "ORDER_SHIPPED",
    delivered: "ORDER_DELIVERED",
    cancelled: "ORDER_CANCELLED",
  };

  if (notificationTypes[status]) {
    await serviceClient.sendNotification({
      userId: order.userId,
      type: notificationTypes[status],
      title: `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your order ${order.orderNumber} has been ${status}.`,
      orderId,
    }, token);
  }

  return order;
};

export const cancelOrder = async (orderId, userId, token) => {
  const order = await Order.findByPk(orderId);
  if (!order) throw new AppError("Order not found", 404, ERROR_CODES.ORDER_NOT_FOUND);

  if (order.userId !== userId) {
    throw new AppError("Not authorized to cancel this order", 403, ERROR_CODES.FORBIDDEN);
  }

  if (!["pending", "confirmed"].includes(order.status)) {
    throw new AppError("Order cannot be cancelled at this stage", 400, ERROR_CODES.ORDER_CANNOT_BE_CANCELLED);
  }

  const orderItems = await OrderItem.findAll({ where: { orderId } });

  for (const item of orderItems) {
    try {
      await serviceClient.releaseInventory(item.productId, orderId, item.quantity, token);
    } catch (e) {
      console.error("Inventory release failed:", e.message);
    }
  }

  await order.update({ status: "cancelled" });

  await serviceClient.sendNotification({
    userId: order.userId,
    type: "ORDER_CANCELLED",
    title: "Order Cancelled",
    message: `Your order ${order.orderNumber} has been cancelled.`,
    orderId,
  }, token);

  return order;
};
