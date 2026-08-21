import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

export const Payment = sequelize.define("Payment", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  orderId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: "USD",
  },
  status: {
    type: DataTypes.ENUM("pending", "processing", "completed", "failed", "refunded"),
    defaultValue: "pending",
  },
  paymentMethod: {
    type: DataTypes.STRING(50),
    defaultValue: "simulated_card",
  },
  transactionId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
  },
  idempotencyKey: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
  },
  failureReason: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {},
  },
}, {
  timestamps: true,
  indexes: [
    { fields: ["orderId"] },
    { fields: ["userId"] },
    { fields: ["status"] },
    { fields: ["transactionId"], unique: true },
    { fields: ["idempotencyKey"], unique: true },
  ],
});

export const PaymentRefund = sequelize.define("PaymentRefund", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  paymentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: "Payments", key: "id" },
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  reason: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("pending", "completed", "failed"),
    defaultValue: "pending",
  },
  transactionId: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
}, {
  timestamps: true,
  indexes: [
    { fields: ["paymentId"] },
  ],
});

Payment.hasMany(PaymentRefund, { foreignKey: "paymentId", as: "refunds" });
PaymentRefund.belongsTo(Payment, { foreignKey: "paymentId", as: "payment" });
