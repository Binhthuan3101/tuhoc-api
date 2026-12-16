import { and, asc, eq, ilike } from "drizzle-orm";
import { books } from "../db/schema.js";
import { db } from "../db/index.js";
import {
  bookIdSchema,
  createBookSchema,
  getBooksQuerySchema,
  updateBookSchema,
} from "../schemas/book.schema.js";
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

export async function addBook(req, res, next) {
  try {
    const { error, value } = createBookSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    const [created] = await db.insert(books).values(value).returning();
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

export const getBook = async (req, res, next) => {
  try {
    const { error, value } = getBooksQuerySchema.validate(req.query);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { page, limit, q } = value;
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
};

export const getBookById = async (req, res, next) => {
  try {
    const { error, value } = bookIdSchema.validate(req.params);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const [book] = await db.select().from(books).where(eq(books.id, value.id));
    if (!book) {
      return res.status(404).json({ error: "Không tìm thấy sách" });
    }
    return res.status(200).json(book);
  } catch (error) {
    return next(error);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const checkId = bookIdSchema.validate(req.params);
    if (checkId.error) {
      return res
        .status(400)
        .json({ message: checkId.error.details[0].message });
    }
    const { error, value } = updateBookSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const [updated] = await db
      .update(books)
      .set(value)
      .where(eq(books.id, checkId.value.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Không tìm thấy sách." });
    }
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
};

export const deletedBook = async (req, res, next) => {
  try {
    const { error, value } = bookIdSchema.validate(req.params);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const [deleted] = await db
      .delete(books)
      .where(eq(books.id, value.id))
      .returning();
    if (!deleted) {
      return res.status(404).json({ error: "Không tìm thấy sách." });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
