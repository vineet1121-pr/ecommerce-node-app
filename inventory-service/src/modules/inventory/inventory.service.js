import { Inventory, InventoryReservation } from "../../models/index.js";
import { AppError, ERROR_CODES } from "../../utils/errors.js";

export const createInventoryRecord = async (data) => {
  const existing = await Inventory.findOne({ where: { productId: data.productId } });
  if (existing) throw new AppError("Inventory record already exists for this product", 409, ERROR_CODES.CONFLICT);
  return Inventory.create(data);
};

export const getInventoryByProduct = async (productId) => {
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);
  return inventory;
};

export const getAllInventory = async (page = 1, limit = 20) => {
  const offset = (page - 1) * limit;
  const { rows: items, count: total } = await Inventory.findAndCountAll({
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const updateStock = async (productId, quantity) => {
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);
  if (quantity < 0) throw new AppError("Stock cannot be negative", 400, ERROR_CODES.BAD_REQUEST);
  inventory.quantity = quantity;
  await inventory.save();
  return inventory;
};

export const increaseStock = async (productId, quantity) => {
  if (quantity <= 0) throw new AppError("Quantity must be positive", 400, ERROR_CODES.BAD_REQUEST);
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);
  inventory.quantity += quantity;
  await inventory.save();
  return inventory;
};

export const decreaseStock = async (productId, quantity) => {
  if (quantity <= 0) throw new AppError("Quantity must be positive", 400, ERROR_CODES.BAD_REQUEST);
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);
  if (inventory.quantity - inventory.reservedQuantity < quantity) {
    throw new AppError("Insufficient stock", 400, ERROR_CODES.INSUFFICIENT_STOCK);
  }
  inventory.quantity -= quantity;
  await inventory.save();
  return inventory;
};

export const checkAvailability = async (productId, quantity) => {
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) return { available: false, quantity: 0, requested: quantity };
  const availableQuantity = inventory.quantity - inventory.reservedQuantity;
  return {
    available: availableQuantity >= quantity,
    quantity: inventory.quantity,
    reservedQuantity: inventory.reservedQuantity,
    availableQuantity,
    requested: quantity,
  };
};

export const reserveStock = async (productId, orderId, quantity) => {
  if (quantity <= 0) throw new AppError("Quantity must be positive", 400, ERROR_CODES.BAD_REQUEST);

  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);

  const availableQuantity = inventory.quantity - inventory.reservedQuantity;
  if (availableQuantity < quantity) {
    throw new AppError("Insufficient stock to reserve", 400, ERROR_CODES.INSUFFICIENT_STOCK);
  }

  const existingReservation = await InventoryReservation.findOne({
    where: { productId, orderId, status: "reserved" },
  });
  if (existingReservation) {
    throw new AppError("Reservation already exists for this order and product", 409, ERROR_CODES.CONFLICT);
  }

  inventory.reservedQuantity += quantity;
  await inventory.save();

  const reservation = await InventoryReservation.create({
    productId,
    orderId,
    quantity,
    status: "reserved",
  });

  return reservation;
};

export const releaseStock = async (productId, orderId, quantity) => {
  const reservation = await InventoryReservation.findOne({
    where: { productId, orderId, status: "reserved" },
  });

  if (!reservation) {
    throw new AppError("Reservation not found", 404, ERROR_CODES.NOT_FOUND);
  }

  const inventory = await Inventory.findOne({ where: { productId } });
  if (inventory) {
    inventory.reservedQuantity = Math.max(0, inventory.reservedQuantity - reservation.quantity);
    await inventory.save();
  }

  reservation.status = "released";
  await reservation.save();

  return reservation;
};

export const fulfillReservation = async (productId, orderId) => {
  const reservation = await InventoryReservation.findOne({
    where: { productId, orderId, status: "reserved" },
  });

  if (!reservation) {
    throw new AppError("Reservation not found", 404, ERROR_CODES.NOT_FOUND);
  }

  const inventory = await Inventory.findOne({ where: { productId } });
  if (inventory) {
    inventory.quantity -= reservation.quantity;
    inventory.reservedQuantity = Math.max(0, inventory.reservedQuantity - reservation.quantity);
    await inventory.save();
  }

  reservation.status = "fulfilled";
  await reservation.save();

  return reservation;
};

export const adjustStock = async (productId, adjustment, reason) => {
  const inventory = await Inventory.findOne({ where: { productId } });
  if (!inventory) throw new AppError("Inventory record not found", 404, ERROR_CODES.NOT_FOUND);
  const newQuantity = inventory.quantity + adjustment;
  if (newQuantity < 0) throw new AppError("Adjustment would result in negative stock", 400, ERROR_CODES.BAD_REQUEST);
  inventory.quantity = newQuantity;
  await inventory.save();
  return inventory;
};
