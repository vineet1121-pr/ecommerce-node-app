import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/database.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.CART_SERVICE_PORT || 3003;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "Cart Service", status: "healthy" });
});

app.use("/cart", cartRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Cart Service running on port ${PORT}`);
  });
};

start();
