import * as orderService from "./order.service.js";
import { success, successWithPagination } from "../../utils/response.js";

export const createOrder = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const order = await orderService.createOrder(req.user.id, req.body.shippingAddress, token, req.body.paymentSucceed !== false);
    return success(res, "Order created successfully", order, 201);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id);
    return success(res, "Order fetched successfully", order);
  } catch (error) {
    next(error);
  }
};

export const getOrderByNumber = async (req, res, next) => {
  try {
    const order = await orderService.getOrderByNumber(req.params.orderNumber);
    return success(res, "Order fetched successfully", order);
  } catch (error) {
    next(error);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await orderService.getUserOrders(req.user.id, page, limit);
    return successWithPagination(res, "Orders fetched successfully", result.orders, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const filters = {
      status: req.query.status,
      paymentStatus: req.query.paymentStatus,
      userId: req.query.userId,
    };
    const result = await orderService.getAllOrders(page, limit, filters);
    return successWithPagination(res, "Orders fetched successfully", result.orders, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status, token);
    return success(res, "Order status updated successfully", order);
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const order = await orderService.cancelOrder(req.params.id, req.user.id, token);
    return success(res, "Order cancelled successfully", order);
  } catch (error) {
    next(error);
  }
};
