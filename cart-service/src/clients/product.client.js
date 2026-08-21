import axios from "axios";
import config from "../config/index.js";

export const getProduct = async (productId) => {
  try {
    const response = await axios.get(`${config.productServiceUrl}/products/${productId}`);
    return response.data.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }
    throw error;
  }
};

export const getProductsByIds = async (ids) => {
  try {
    const response = await axios.post(`${config.productServiceUrl}/products/by-ids`, { ids });
    return response.data.data;
  } catch (error) {
    throw error;
  }
};

export const checkInventory = async (productId, quantity) => {
  try {
    const response = await axios.get(`${config.inventoryServiceUrl}/inventory/${productId}/availability`, {
      params: { quantity },
    });
    return response.data.data;
  } catch (error) {
    return { available: true };
  }
};
