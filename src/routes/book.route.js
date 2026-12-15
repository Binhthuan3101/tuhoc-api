import { Router } from "express";
import { db } from "../db/index.js";
import { books } from "../db/schema.js";
import { and, asc, eq, ilike } from "drizzle-orm";
import { verifyToken } from "../middleware/auth.middleware.js";

function parsePositiveInt(raw, { defaultValue, min = 1, max = 100 } = {}) {
  if (raw === undefined) return defaultValue;
  if (typeof raw !== "string" || !/^\d+$/.test(raw.trim())) return null;
  const num = Number(raw.trim());
  if (!Number.isSafeInteger(num) || num < min || num > max) {
    return null;
  }
  return num;
}

function parseBookId(rawId) {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId.trim())) return null;
  const id = Number(rawId.trim());
  return Number.isSafeInteger(id) && id >= 1 ? id : null;
}
function validateNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}
function validateNonNegativeInt(val) {
  return typeof val === "number" && Number.isInteger(val) && val >= 0;
}
const route = Router();

route.post("/", verifyToken, async (req, res, next) => {
  try {
    const { title, author, price } = req.body ?? {};
    if (
      !validateNonEmptyString(title) ||
      !validateNonEmptyString(author) ||
      !validateNonNegativeInt(price)
    ) {
      return res.status(400).json({
        error:
          "Dữ liệu không hợp lệ. Cần title, author (Chuỗi có nội dung) và price (số nguyên >=0).",
      });
    }

    const [created] = await db
      .insert(books)
      .values({ title: title.trim(), author: author.trim(), price })
      .returning();
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

route.get("/", async (req, res, next) => {
  try {
    const page = parsePositiveInt(req.query.page, { defaultValue: 1, min: 1 });
    const limit = parsePositiveInt(req.query.limit, {
      defaultValue: 5,
      min: 1,
      max: 100,
    });
    if (page === null || limit === null) {
      return res.status(400).json({
        error:
          "Tham số phân trang không hợp lệ. page và limit phải là số nguyên dương(>=1)",
      });
    }
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const conditions = [];
    if (q.length > 0) {
      conditions.push(ilike(books.title, `%${q}%`));
    }
    const offset = (page - 1) * limit;
    const rows = await db
      .select()
      .from(books)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(books.id))
      .limit(limit)
      .offset(offset);
    return res.status(200).json(rows);
  } catch (error) {
    return next(error);
  }
});

route.get("/:id", async (req, res, next) => {
  try {
    const id = parseBookId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "ID sách không hợp lệ." });
    }

    const [book] = await db.select().from(books).where(eq(books.id, id));
    if (!book) {
      return res.status(404).json({ error: "Không tìm thấy sách" });
    }
    return res.status(200).json(book);
  } catch (error) {
    return next(error);
  }
});

route.patch("/:id", verifyToken, async (req, res, next) => {
  try {
    const id = parseBookId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "ID sách không hợp lệ." });
    }
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ error: "Body không hợp lệ.s" });
    }
    const updates = {};
    let hasSupportedField = false;

    if (Object.prototype.hasOwnProperty.call(body, "title")) {
      hasSupportedField = true;
      if (!validateNonEmptyString(body.title)) {
        return res
          .status(400)
          .json({ error: "title phải là chuỗi có nội dung." });
      }
      updates.title = body.title.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "author")) {
      hasSupportedField = true;
      if (!validateNonEmptyString(body.author)) {
        return res
          .status(400)
          .json({ error: "author phải là chuỗi có nội dung." });
      }
      updates.author = body.author.trim();
    }
    if (Object.prototype.hasOwnProperty.call(body, "price")) {
      hasSupportedField = true;
      if (!validateNonNegativeInt(body.price)) {
        return res
          .status(400)
          .json({ error: "price phải là số nguyên không âm." });
      }
      updates.price = body.price;
    }

    if (!hasSupportedField || Object.keys(updates).length === 0) {
      return res.status(400).json({
        error:
          "Cần cung cấp ít nhất một trường hợp lệ trong: title, author, price.",
      });
    }

    const [updated] = await db
      .update(books)
      .set(updates)
      .where(eq(books.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Không tìm thấy sách." });
    }
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
});

route.delete("/:id", verifyToken, async (req, res, next) => {
  try {
    const id = parseBookId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "ID không hợp lệ" });
    }
    const [deleted] = await db
      .delete(books)
      .where(eq(books.id, id))
      .returning();
    if (!deleted) {
      return res.status(404).json({ error: "Không tìm thấy sách." });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});
export default route;
