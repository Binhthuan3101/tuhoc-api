import { Router } from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  addBook,
  deletedBook,
  getBook,
  getBookById,
  updateBook,
} from "../controllers/book.controller.js";

const route = Router();

route.post("/", verifyToken, addBook);

route.get("/", verifyToken, getBook);

route.get("/:id", getBookById);

route.patch("/:id", verifyToken, updateBook);
route.put("/:id", verifyToken, updateBook);

route.delete("/:id", verifyToken, deletedBook);
export default route;
