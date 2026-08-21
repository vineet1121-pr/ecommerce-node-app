import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/index.js";
import routes from "./routes/index.js";
import { requestId, requestLogger } from "./middlewares/request.middleware.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(requestId);
app.use(requestLogger);

app.use((req, res, next) => {
  res.setHeader("X-Powered-By", "ecommerce-gateway");
  next();
});

app.use(routes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errorCode: "NOT_FOUND",
  });
});

app.use((err, req, res, _next) => {
  console.error("Gateway error:", err);
  res.status(500).json({
    success: false,
    message: "Internal gateway error",
    errorCode: "GATEWAY_ERROR",
  });
});

app.listen(config.port, () => {
  console.log(`API Gateway running on port ${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
});
