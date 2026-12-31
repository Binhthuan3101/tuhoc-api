import "dotenv/config";
import express from "express";
import apiRoute from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { env } from "./config/env.js";
import { apiLimit } from "./middleware/rateLimit.js";
import helmet from "helmet";
import { errorHandle, notFound } from "./middleware/errorHandle.js";
import { pinoHttp } from "pino-http";
import { logger } from "./logger.js";

const app = express();
app.use(
  pinoHttp({
    logger,
    serializers: {
      req: (req) => ({ method: req.method, url: req.url }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  }),
);
app.use(helmet());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(apiLimit);
app.use(apiRoute);
app.use(notFound);
app.use(errorHandle);
app.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
});
