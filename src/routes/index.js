import { Router } from "express";
import authRoute from "./auth.route.js";
import bookRoute from "./book.route.js";
import jobRoute from "./jobs.route.js";
import uploadRoute from "./upload.route.js";
const apiRoute = Router();

apiRoute.use(authRoute, bookRoute, jobRoute, uploadRoute);

export default apiRoute;
