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
const route = Router();

route.get("/", getJobs);

route.get("/:id", getDetailJob);

route.post("/", verifyToken, createJob);

route.patch("/:id", verifyToken, handleUpdate);
route.put("/:id", verifyToken, handleUpdate);

route.delete("/:id", verifyToken, deleteJob);

export default route;
