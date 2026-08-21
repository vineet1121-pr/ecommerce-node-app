import * as inventoryService from "./inventory.service.js";
import { success } from "../../utils/response.js";

export const createInventory = async (req, res, next) => {
  try {
    const inventory = await inventoryService.createInventoryRecord(req.body);
    return success(res, "Inventory record created", inventory, 201);
  } catch (error) {
    next(error);
  }
};

export const getInventory = async (req, res, next) => {
  try {
    const inventory = await inventoryService.getInventoryByProduct(req.params.productId);
    return success(res, "Inventory fetched successfully", inventory);
  } catch (error) {
    next(error);
  }
};

export const getAllInventory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await inventoryService.getAllInventory(page, limit);
    return success(res, "Inventory fetched successfully", result);
  } catch (error) {
    next(error);
  }
};

export const updateStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.updateStock(req.params.productId, req.body.quantity);
    return success(res, "Stock updated successfully", inventory);
  } catch (error) {
    next(error);
  }
};

export const increaseStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.increaseStock(req.params.productId, req.body.quantity);
    return success(res, "Stock increased successfully", inventory);
  } catch (error) {
    next(error);
  }
};

export const decreaseStock = async (req, res, next) => {
  try {
    const inventory = await inventoryService.decreaseStock(req.params.productId, req.body.quantity);
    return success(res, "Stock decreased successfully", inventory);
  } catch (error) {
    next(error);
  }
};

export const checkAvailability = async (req, res, next) => {
  try {
    const quantity = parseInt(req.query.quantity) || 1;
    const result = await inventoryService.checkAvailability(req.params.productId, quantity);
    return success(res, "Availability checked", result);
  } catch (error) {
    next(error);
  }
};

export const reserveStock = async (req, res, next) => {
  try {
    const reservation = await inventoryService.reserveStock(
      req.body.productId,
      req.body.orderId,
      req.body.quantity
    );
    return success(res, "Stock reserved successfully", reservation, 201);
  } catch (error) {
    next(error);
  }
};

export const releaseStock = async (req, res, next) => {
  try {
    const reservation = await inventoryService.releaseStock(
      req.body.productId,
      req.body.orderId,
      req.body.quantity
    );
    return success(res, "Stock released successfully", reservation);
  } catch (error) {
    next(error);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const { adjustment, reason } = req.body;
    const inventory = await inventoryService.adjustStock(req.params.productId, adjustment, reason);
    return success(res, "Stock adjusted successfully", inventory);
  } catch (error) {
    next(error);
  }
};

export const fulfillReservation = async (req, res, next) => {
  try {
    const { productId, orderId } = req.body;
    const reservation = await inventoryService.fulfillReservation(productId, orderId);
    return success(res, "Reservation fulfilled successfully", reservation);
  } catch (error) {
    next(error);
  }
};
