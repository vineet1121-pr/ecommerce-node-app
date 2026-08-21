import axios from "axios";
import config from "../config/index.js";

export const getCart = async (userId, token) => {
  const response = await axios.get(`${config.cartServiceUrl}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
};

export const clearCart = async (userId, token) => {
  await axios.delete(`${config.cartServiceUrl}/cart`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const reserveInventory = async (productId, orderId, quantity, token) => {
  const response = await axios.post(`${config.inventoryServiceUrl}/inventory/reserve`, {
    productId,
    orderId,
    quantity,
  }, { headers: { Authorization: `Bearer ${token}` } });
  return response.data.data;
};

export const releaseInventory = async (productId, orderId, quantity, token) => {
  await axios.post(`${config.inventoryServiceUrl}/inventory/release`, {
    productId,
    orderId,
    quantity,
  }, { headers: { Authorization: `Bearer ${token}` } });
};

export const fulfillInventory = async (productId, orderId) => {
  const inventoryServiceUrl = config.inventoryServiceUrl;
  await axios.post(`${inventoryServiceUrl}/inventory/fulfill`, {
    productId,
    orderId,
  });
};

export const createPayment = async (data, token) => {
  const response = await axios.post(`${config.paymentServiceUrl}/payments`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data;
};

export const simulatePayment = async (paymentId, succeed, token) => {
  const response = await axios.post(`${config.paymentServiceUrl}/payments/${paymentId}/simulate`, {
    succeed,
  }, { headers: { Authorization: `Bearer ${token}` } });
  return response.data.data;
};

export const sendNotification = async (data, token) => {
  try {
    await axios.post(`${config.notificationServiceUrl}/notifications`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};
