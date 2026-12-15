import { count } from "drizzle-orm";
import { db, pool } from "../db/index.js";
import { books } from "./schema.js";

const sampleBooks = [
  { title: "Node thực hành", author: "Mai An", price: 120000 },
  {
    title: "Node.js nâng cao với PostgreSQL",
    author: "Trần Minh",
    price: 185000,
  },
  {
    title: "Xây dựng REST API bằng Node và Express",
    author: "Lê Thảo",
    price: 150000,
  },
  {
    title: "Nhập môn Cơ sở dữ liệu quan hệ",
    author: "Phạm Khoa",
    price: 95000,
  },
  { title: "Kiến trúc phần mềm hiện đại", author: "Đỗ Hoàng", price: 210000 },
  { title: "Tài liệu hướng dẫn miễn phí", author: "Nguyễn Hà", price: 0 },
];

async function seed() {
  const [{ value: existingCount }] = await db
    .select({ value: count() })
    .from(books);
  if (existingCount === 0) {
    await db.insert(books).values(sampleBooks);
    console.log(`Đã thêm ${sampleBooks.length} đầu sách mẫu.`);
  } else {
    console.log(
      `Bảng books đã có ${existingCount} bản ghi, bỏ qua seed trùng.`,
    );
  }
}

seed()
  .catch((err) => {
    console.error("lỗi seed dữ liệu: ", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
