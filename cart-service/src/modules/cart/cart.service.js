import { Cart, CartItem } from "../../models/index.js";
import * as productClient from "../../clients/product.client.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

export const getCart = async (userId) => {
  let cart = await Cart.findOne({
    where: { userId },
    include: [{ model: CartItem, as: "CartItems" }],
  });

  if (!cart) {
    cart = await Cart.create({ userId });
    cart.CartItems = [];
  }

  const subtotal = cart.CartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);

  return {
    id: cart.id,
    userId: cart.userId,
    items: cart.CartItems,
    itemCount: cart.CartItems.length,
    subtotal: parseFloat(subtotal.toFixed(2)),
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
};

export const addItem = async (userId, productId, quantity = 1) => {
  if (quantity < 1) {
    throw new AppError("Quantity must be at least 1", 400, ERROR_CODES.VALIDATION_ERROR);
  }

  const product = await productClient.getProduct(productId);
  if (!product) {
    throw new AppError("Product not found", 404, ERROR_CODES.PRODUCT_NOT_FOUND);
  }

  if (product.status !== "active") {
    throw new AppError("Product is not available", 400, ERROR_CODES.BAD_REQUEST);
  }

  let cart = await Cart.findOne({ where: { userId } });
  if (!cart) {
    cart = await Cart.create({ userId });
  }

  const existingItem = await CartItem.findOne({
    where: { cartId: cart.id, productId },
  });

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.price = product.price;
    await existingItem.save();
  } else {
    await CartItem.create({
      cartId: cart.id,
      productId,
      quantity,
      price: product.price,
      productName: product.name,
      productImage: product.thumbnail,
      sku: product.sku,
    });
  }

  return getCart(userId);
};

export const updateItemQuantity = async (userId, productId, quantity) => {
  if (quantity < 1) {
    throw new AppError("Quantity must be at least 1", 400, ERROR_CODES.VALIDATION_ERROR);
  }

  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) {
    throw new AppError("Cart not found", 404, ERROR_CODES.NOT_FOUND);
  }

  const item = await CartItem.findOne({
    where: { cartId: cart.id, productId },
  });

  if (!item) {
    throw new AppError("Item not found in cart", 404, ERROR_CODES.NOT_FOUND);
  }

  item.quantity = quantity;
  await item.save();

  return getCart(userId);
};

export const removeItem = async (userId, productId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) {
    throw new AppError("Cart not found", 404, ERROR_CODES.NOT_FOUND);
  }

  const item = await CartItem.findOne({
    where: { cartId: cart.id, productId },
  });

  if (!item) {
    throw new AppError("Item not found in cart", 404, ERROR_CODES.NOT_FOUND);
  }

  await item.destroy();
  return getCart(userId);
};

export const clearCart = async (userId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) {
    throw new AppError("Cart not found", 404, ERROR_CODES.NOT_FOUND);
  }

  await CartItem.destroy({ where: { cartId: cart.id } });
  return getCart(userId);
};

export const getCartItems = async (userId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) return [];
  const items = await CartItem.findAll({ where: { cartId: cart.id } });
  return items;
};
