import * as cartService from "./cart.service.js";
import { success } from "../../utils/response.js";

export const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user.id);
    return success(res, "Cart fetched successfully", cart);
  } catch (error) {
    next(error);
  }
};

export const addItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await cartService.addItem(req.user.id, productId, quantity);
    return success(res, "Item added to cart", cart, 201);
  } catch (error) {
    next(error);
  }
};

export const updateItemQuantity = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await cartService.updateItemQuantity(req.user.id, req.params.productId, quantity);
    return success(res, "Cart updated successfully", cart);
  } catch (error) {
    next(error);
  }
};

export const removeItem = async (req, res, next) => {
  try {
    const cart = await cartService.removeItem(req.user.id, req.params.productId);
    return success(res, "Item removed from cart", cart);
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await cartService.clearCart(req.user.id);
    return success(res, "Cart cleared successfully", cart);
  } catch (error) {
    next(error);
  }
};
