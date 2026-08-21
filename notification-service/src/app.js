import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/database.js";
import notificationRoutes from "./modules/notification/notification.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3007;

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "Notification Service", status: "healthy" });
});

app.use("/", notificationRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Notification Service running on port ${PORT}`);
  });
};

start();
