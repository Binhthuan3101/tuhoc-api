# k20-day53-library-api

API Express quản lý danh mục sách sử dụng **PostgreSQL** và **Drizzle ORM**, kèm script kiểm tra băm và so sánh mật khẩu với **bcrypt**.

## Biến môi trường

Tạo file `.env` ở thư mục gốc từ `.env.example` (file `.env` đã được đưa vào `.gitignore` để không đẩy lên Git):

| Tên biến       | Mô tả                                           | Ví dụ                                                         |
| -------------- | ----------------------------------------------- | ------------------------------------------------------------- |
| `PORT`         | Cổng chạy server Express                        | `8080`                                                        |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL dành riêng cho bài tập | `postgresql://postgres:password@localhost:5432/library_day53` |

Ví dụ `.env.example`:

```env
PORT=8080
DATABASE_URL=postgresql://postgres:password@localhost:5432/library_day53
```

## Cài đặt & chạy migration

1. Cài đặt dependencies:

   ```bash
   npm install
   ```

2. Tạo file `.env` từ `.env.example` và cập nhật `DATABASE_URL` trỏ tới database PostgreSQL riêng của bạn.

3. Sinh file migration từ schema (nếu chỉnh sửa schema) và chạy migration lên database:

   ```bash
   npx drizzle-kit generate
   npx drizzle-kit migrate
   ```

   _(Lưu ý: giữ các file migration trong thư mục `drizzle/` để commit lên GitHub.)_

4. Nạp dữ liệu mẫu (ít nhất 6 đầu sách, có ít nhất 3 tên chứa từ `Node`):

   ```bash
   node src/db/seed.js
   ```

## Khởi động server

Chạy chế độ phát triển (tự động theo dõi thay đổi file):

```bash
npm run dev
```

Hoặc khởi động trực tiếp:

```bash
node src/server.js
```

Server mặc định lắng nghe tại `http://localhost:8080`.

## Tài liệu endpoints & gọi thử API

### 1. Tạo sách mới — `POST /books`

Nhận `title` (chuỗi có nội dung), `author` (chuỗi có nội dung), `price` (số nguyên không âm). Trả về `201` kèm bản ghi vừa tạo (có `id` và `createdAt`). Dữ liệu không hợp lệ trả `400`.

```bash
curl -i -X POST http://localhost:8080/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Node thực hành","author":"Mai An","price":120000}'
```

### 2. Tìm kiếm & phân trang danh sách sách — `GET /books`

Query params:

- `q`: tìm theo một phần tên sách, không phân biệt hoa thường.
- `page`: số trang, mặc định `1` (phải là số nguyên dương; sai trả `400`).
- `limit`: số lượng mỗi trang, mặc định `5` (phải là số nguyên dương; sai trả `400`).

Lọc trước khi phân trang, sắp xếp theo `id` tăng dần. Trả về mảng sách (`[]` nếu không có kết quả).

```bash
curl -s "http://localhost:8080/books?q=node&page=1&limit=2"
curl -s "http://localhost:8080/books?q=node&page=2&limit=2"
```

### 3. Lấy chi tiết sách theo ID — `GET /books/:id`

Trả về `200` cùng thông tin sách; `404` nếu ID hợp lệ nhưng không tồn tại; `400` nếu ID không hợp lệ.

```bash
curl -i http://localhost:8080/books/1
```

### 4. Cập nhật một phần thông tin sách — `PATCH /books/:id`

Nhận một hoặc nhiều trường trong `title`, `author`, `price`. Phải có ít nhất một trường được hỗ trợ; chấp nhận `price: 0`; giữ nguyên các trường không gửi. Trả về `200` kèm sách sau cập nhật, `404` nếu không tồn tại, `400` nếu dữ liệu hoặc ID không hợp lệ.

```bash
curl -i -X PATCH http://localhost:8080/books/1 \
  -H "Content-Type: application/json" \
  -d '{"price":0}'
```

### 5. Xóa sách theo ID — `DELETE /books/:id`

Xóa sách theo ID: trả về `204` nếu xóa thành công, `404` nếu sách không tồn tại, `400` nếu ID không hợp lệ.

```bash
curl -i -X DELETE http://localhost:8080/books/1
```

## Kiểm tra băm mật khẩu với bcrypt

Chạy script kiểm tra tạo hai mã băm từ cùng một mật khẩu mẫu và so sánh mật khẩu đúng / sai:

```bash
node src/scripts/bcrypt-demo.js
```

## Tự kiểm tra

1. Chạy migration trên database trống, gọi `POST /books` rồi dùng `id` trả về gọi `GET /books/:id` để xác nhận dữ liệu khớp.
2. Gọi `GET /books?q=node&limit=2` cho `page=1` và `page=2` để kiểm tra kết quả lọc đúng tên sách và không trùng `id` giữa hai trang.
3. Gửi `PATCH /books/:id` với `{"price":0}` và kiểm tra `price` đổi thành `0` trong khi `title` và `author` giữ nguyên.
4. Gọi `DELETE /books/:id` cho sách vừa tạo, kiểm tra `GET /books/:id` trả `404`, và gọi `GET /books?page=0` kiểm tra trả `400`.
5. Chạy script `bcrypt` và xác nhận hai mã băm của cùng mật khẩu mẫu khác nhau, so sánh mật khẩu đúng in `true` và mật khẩu sai in `false`.
