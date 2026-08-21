import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/database.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.INVENTORY_SERVICE_PORT || 3006;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "Inventory Service", status: "healthy" });
});

app.use("/", inventoryRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Inventory Service running on port ${PORT}`);
  });
};

start();
