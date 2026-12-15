import { count } from "drizzle-orm";
import { db, pool } from "../db/index.js";
import { books ,users} from "./schema.js";
import bcrypt from "bcrypt";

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
  try {
    // Mật khẩu gốc của emilys trên DummyJSON là "emilyspass"
    const hashedPassword = await bcrypt.hash("emilyspass", 10);

    await db
      .insert(users)
      .values({
        username: "emilys",
        email: "emily.johnson@x.dummyjson.com",
        password: hashedPassword,
        firstName: "Emily",
        lastName: "Johnson",
        gender: "female",
        image: "https://dummyjson.com/icon/emilys/128",
      })
      .onConflictDoNothing();

    console.log("Đã chèn user 'emilys' (mật khẩu: emilyspass) thành công!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi seed dữ liệu:", error);
    process.exit(1);
  }
}

seed();
