import { serial, integer, text, timestamp, pgTable } from "drizzle-orm/pg-core";

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  price: integer("price").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().default(""),
  firstName: text("first_name").notNull().default(""),
  lastName: text("last_name").notNull().default(""),
  gender: text("gender").notNull().default("Other"), // 'Male' | 'Female' | 'Other'
  image: text("image").notNull().default("https://dummyjson.com"),
  refreshToken: text("refresh_token"),
  createdAt: timestamp("created_at").defaultNow(),
});
