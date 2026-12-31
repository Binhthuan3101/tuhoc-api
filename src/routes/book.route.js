import { Router } from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  addBook,
  deletedBook,
  getBook,
  getBookById,
  updateBook,
} from "../controllers/book.controller.js";

const bookRoute = Router();

bookRoute.post("/books/", verifyToken, addBook);

bookRoute.get("/books/", verifyToken, getBook);

bookRoute.get("/books/:id", getBookById);

bookRoute.patch("/books/:id", verifyToken, updateBook);
bookRoute.put("/books/:id", verifyToken, updateBook);

bookRoute.delete("/books/:id", verifyToken, deletedBook);
export default bookRoute;
