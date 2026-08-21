import { Sequelize } from "sequelize";
import config from "./index.js";

const sequelize = new Sequelize(config.databaseUrl, {
  dialect: "postgres",
  logging: config.nodeEnv === "development" ? console.log : false,
  pool: { max: 10, min: 2, acquire: 30000, idle: 10000 },
});

export const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Inventory Service PostgreSQL connected");
    await sequelize.sync({ alter: true });
    console.log("Inventory Service models synced");
  } catch (error) {
    console.error(`PostgreSQL connection error: ${error.message}`);
    process.exit(1);
  }
};

export default sequelize;
