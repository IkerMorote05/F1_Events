
import "./config/loadEnv.js";

import express from "express";
import cors from "cors";
import helmet from "helmet";import rateLimit from "express-rate-limit";
import circuitRoutes from "./routes/circuitRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());

const clientOrigins = new Set([
  process.env.CLIENT_URL || "http://localhost:4200",
]);

if (process.env.NODE_ENV !== "production") {
  clientOrigins.add("http://localhost:4200");
  clientOrigins.add("http://127.0.0.1:4200");
}

app.use(cors({
  origin: [...clientOrigins],
}));

app.use(express.json({
  limit: "20kb",
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false,
}));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "F1 AI Multi-Agent Server",
    version: "1.0.0",
  });
});

app.use("/api", chatRoutes);
app.use("/api/circuits", circuitRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3001;

if (!process.env.GROQ_API_KEY) {
  throw new Error("Falta configurar GROQ_API_KEY");
}

app.listen(PORT, () => {
  console.log(`F1 AI Server running on port ${PORT}`);
});
