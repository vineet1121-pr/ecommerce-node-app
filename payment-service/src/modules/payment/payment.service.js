import { v4 as uuidv4 } from "uuid";
import { Payment, PaymentRefund } from "../../models/index.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

const generateTransactionId = () => `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const createPayment = async (data) => {
  if (data.idempotencyKey) {
    const existing = await Payment.findOne({ where: { idempotencyKey: data.idempotencyKey } });
    if (existing) {
      return existing;
    }
  }

  const payment = await Payment.create({
    orderId: data.orderId,
    userId: data.userId,
    amount: data.amount,
    currency: data.currency || "USD",
    paymentMethod: data.paymentMethod || "simulated_card",
    idempotencyKey: data.idempotencyKey || null,
    metadata: data.metadata || {},
    status: "pending",
  });

  return payment;
};

export const simulatePayment = async (paymentId, succeed = true) => {
  const payment = await Payment.findByPk(paymentId);
  if (!payment) throw new AppError("Payment not found", 404, ERROR_CODES.PAYMENT_NOT_FOUND);

  if (payment.status === "completed") {
    throw new AppError("Payment already completed", 400, ERROR_CODES.ALREADY_PROCESSED);
  }

  payment.status = "processing";
  await payment.save();

  await new Promise((resolve) => setTimeout(resolve, 500));

  if (succeed) {
    payment.status = "completed";
    payment.transactionId = generateTransactionId();
  } else {
    payment.status = "failed";
    payment.failureReason = "Simulated payment failure";
    payment.transactionId = generateTransactionId();
  }

  await payment.save();
  return payment;
};

export const getPayment = async (paymentId) => {
  const payment = await Payment.findByPk(paymentId, {
    include: [{ model: PaymentRefund, as: "refunds" }],
  });
  if (!payment) throw new AppError("Payment not found", 404, ERROR_CODES.PAYMENT_NOT_FOUND);
  return payment;
};

export const getPaymentByOrderId = async (orderId) => {
  const payment = await Payment.findOne({
    where: { orderId },
    include: [{ model: PaymentRefund, as: "refunds" }],
    order: [["createdAt", "DESC"]],
  });
  if (!payment) throw new AppError("Payment not found for this order", 404, ERROR_CODES.PAYMENT_NOT_FOUND);
  return payment;
};

export const getPaymentStatus = async (paymentId) => {
  const payment = await Payment.findByPk(paymentId);
  if (!payment) throw new AppError("Payment not found", 404, ERROR_CODES.PAYMENT_NOT_FOUND);
  return {
    id: payment.id,
    status: payment.status,
    transactionId: payment.transactionId,
    amount: payment.amount,
    currency: payment.currency,
  };
};

export const refundPayment = async (paymentId, amount, reason) => {
  const payment = await Payment.findByPk(paymentId);
  if (!payment) throw new AppError("Payment not found", 404, ERROR_CODES.PAYMENT_NOT_FOUND);

  if (payment.status !== "completed") {
    throw new AppError("Can only refund completed payments", 400, ERROR_CODES.BAD_REQUEST);
  }

  const totalRefunded = await PaymentRefund.sum("amount", {
    where: { paymentId, status: "completed" },
  }) || 0;

  const refundAmount = parseFloat(amount);
  if (totalRefunded + refundAmount > parseFloat(payment.amount)) {
    throw new AppError("Refund amount exceeds original payment", 400, ERROR_CODES.BAD_REQUEST);
  }

  const refund = await PaymentRefund.create({
    paymentId,
    amount: refundAmount,
    reason,
    status: "completed",
    transactionId: generateTransactionId(),
  });

  if (totalRefunded + refundAmount >= parseFloat(payment.amount)) {
    payment.status = "refunded";
    await payment.save();
  }

  return refund;
};

export const getUserPayments = async (userId, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  const { rows: payments, count: total } = await Payment.findAndCountAll({
    where: { userId },
    include: [{ model: PaymentRefund, as: "refunds", attributes: ["id", "amount", "status"] }],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return { payments, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getOrderPayments = async (orderId) => {
  return Payment.findAll({
    where: { orderId },
    include: [{ model: PaymentRefund, as: "refunds" }],
    order: [["createdAt", "DESC"]],
  });
};
