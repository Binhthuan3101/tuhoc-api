import { Router } from "express";
import { db } from "../db/index.js";
import { jobs } from "../db/schema.js";
import { count, desc, eq, and, ilike } from "drizzle-orm";
import {
  createJobSchema,
  jobIdSchema,
  updateJobSchema,
} from "../schemas/jobs.schema.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  createJob,
  deleteJob,
  getDetailJob,
  getJobs,
  handleUpdate,
} from "../controllers/jobs.controller.js";
const jobRoute = Router();

jobRoute.get("/jobs/", getJobs);

jobRoute.get("/jobs/:id", getDetailJob);

jobRoute.post("/jobs/", verifyToken, createJob);

jobRoute.patch("/jobs/:id", verifyToken, handleUpdate);
jobRoute.put("/jobs/:id", verifyToken, handleUpdate);

jobRoute.delete("/jobs/:id", verifyToken, deleteJob);

export default jobRoute;
