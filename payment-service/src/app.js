import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/database.js";
import paymentRoutes from "./modules/payment/payment.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.PAYMENT_SERVICE_PORT || 3005;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "Payment Service", status: "healthy" });
});

app.use("/", paymentRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Payment Service running on port ${PORT}`);
  });
};

start();
