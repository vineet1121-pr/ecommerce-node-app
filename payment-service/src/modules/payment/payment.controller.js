import * as paymentService from "./payment.service.js";
import { success } from "../../utils/response.js";

export const createPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.createPayment(req.body);
    return success(res, "Payment created successfully", payment, 201);
  } catch (error) {
    next(error);
  }
};

export const simulatePayment = async (req, res, next) => {
  try {
    const { succeed } = req.body;
    const payment = await paymentService.simulatePayment(req.params.id, succeed !== false);
    return success(res, "Payment processed", payment);
  } catch (error) {
    next(error);
  }
};

export const getPayment = async (req, res, next) => {
  try {
    const payment = await paymentService.getPayment(req.params.id);
    return success(res, "Payment fetched successfully", payment);
  } catch (error) {
    next(error);
  }
};

export const getPaymentByOrderId = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentByOrderId(req.params.orderId);
    return success(res, "Payment fetched successfully", payment);
  } catch (error) {
    next(error);
  }
};

export const getPaymentStatus = async (req, res, next) => {
  try {
    const status = await paymentService.getPaymentStatus(req.params.id);
    return success(res, "Payment status fetched", status);
  } catch (error) {
    next(error);
  }
};

export const refundPayment = async (req, res, next) => {
  try {
    const { amount, reason } = req.body;
    const refund = await paymentService.refundPayment(req.params.id, amount, reason);
    return success(res, "Refund processed successfully", refund, 201);
  } catch (error) {
    next(error);
  }
};

export const getUserPayments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await paymentService.getUserPayments(req.user.id, page, limit);
    return success(res, "Payments fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const getOrderPayments = async (req, res, next) => {
  try {
    const payments = await paymentService.getOrderPayments(req.params.orderId);
    return success(res, "Payments fetched successfully", payments);
  } catch (error) {
    next(error);
  }
};
