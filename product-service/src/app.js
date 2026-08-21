import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/database.js";
import productRoutes from "./modules/product/product.routes.js";
import categoryRoutes from "./modules/category/category.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.PRODUCT_SERVICE_PORT || 3002;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "Product Service", status: "healthy" });
});

app.use("/products", productRoutes);
app.use("/categories", categoryRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Product Service running on port ${PORT}`);
  });
};

start();
