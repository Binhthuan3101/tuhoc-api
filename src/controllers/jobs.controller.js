import { eq, and, desc, ilike, count } from "drizzle-orm";
import { db } from "../db/index.js";
import { jobs } from "../db/schema.js";
import {
  createJobSchema,
  jobIdSchema,
  paramsJobSchema,
  updateJobSchema,
} from "../schemas/jobs.schema.js";
export const getJobs = async (req, res) => {
  try {
    const queryParams = paramsJobSchema.safeParse(req.query);
    if (!queryParams.success) {
      return res.status(400).json({
        message: "Tham số tìm kiếm không hợp lệ",
        error: queryParams.error.flatten().fieldErrors,
      });
    }
    const { q, page, status, limit } = queryParams.data;
    const offset = (page - 1) * limit;
    const conditions = [];
    if (q) {
      conditions.push(ilike(jobs.jobName, `%${q}%`));
    }
    if (status === "completed") {
      conditions.push(eq(jobs.status, true));
    } else if (status === "pending") {
      conditions.push(eq(jobs.status, false));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const data = await db
      .select()
      .from(jobs)
      .where(whereClause)
      .orderBy(desc(jobs.id))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db
      .select({ total: count() })
      .from(jobs)
      .where(whereClause);
    if (!data)
      return res.status(400).json({ message: "Lỗi không tìm thấy công việc" });

    return res.status(200).json({
      data,
      pagination: { page, limit, total, totalPage: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách jobs:", error);
    return res.status(500).json({ message: "Lỗi server khi tải dữ liệu" });
  }
};

export const getDetailJob = async (req, res) => {
  try {
    const paramParsed = jobIdSchema.safeParse(req.params);
    if (!paramParsed.success) {
      return res.status(400).json({ message: "ID công việc không hợp lệ" });
    }
    const [job] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, paramParsed.data.id));
    if (!job) {
      return res.status(404).json({ message: "Không tìm thấy công việc này" });
    }
    return res.status(200).json(job);
  } catch (error) {
    console.error("Lỗi lấy chi tiết job:", error);
  }
};

export const createJob = async (req, res) => {
  try {
    const parsed = createJobSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Dữ liệu không hợp lệ.",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const [createdJob] = await db.insert(jobs).values(parsed.data).returning();

    return res.status(201).json(createdJob);
  } catch (error) {
    console.error("Lỗi tạo job:", error);
    return res.status(500).json({ message: "Thêm công việc thất bại" });
  }
};

export const handleUpdate = async (req, res) => {
  try {
    const paramParsed = jobIdSchema.safeParse(req.params);
    if (!paramParsed.success) {
      return res.status(400).json({ message: "ID công việc không hợp lệ." });
    }

    const bodyParsed = updateJobSchema.safeParse(req.body);
    if (!bodyParsed.success) {
      return res.status(400).json({
        message: "Dữ liệu cập nhật không hợp lệ",
        errors: bodyParsed.error.flatten().fieldErrors,
      });
    }

    const [updateJobs] = await db
      .update(jobs)
      .set(bodyParsed.data)
      .where(eq(jobs.id, paramParsed.data.id))
      .returning();

    if (!updateJobs) {
      return res.status(400).json({ message: "Không tìm thấy công việc" });
    }
    return res.status(200).json(updateJobs);
  } catch (error) {
    console.error("Lỗi cập nhật dữ liệu:", error);
    return res.status(500).json({ message: "Cập nhật công việc thất bại" });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const paramParsed = jobIdSchema.safeParse(req.params);
    if (!paramParsed.success) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const [deletedJob] = await db
      .delete(jobs)
      .where(eq(jobs.id, paramParsed.data.id))
      .returning();
    if (!deletedJob) {
      return res
        .status(400)
        .json({ message: "Không tìm thấy công việc để xóa" });
    }
    return res
      .status(204)
      .json({ message: "Xóa công việc thành công", data: deletedJob });
  } catch (error) {
    console.error("Lỗi xóa công việc thất bại: ", error);
    return res.status(500).json({
      message: "Xóa công việc thất bại",
    });
  }
};
