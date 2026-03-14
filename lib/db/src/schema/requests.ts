import { pgTable, serial, integer, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { tutorProfilesTable } from "./tutors";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const requestStatusEnum = pgEnum("request_status", ["pending", "accepted", "rejected", "completed"]);
export const requestTeachingModeEnum = pgEnum("request_teaching_mode", ["online", "home"]);

export const requestsTable = pgTable("tutor_requests", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  tutorId: integer("tutor_id").notNull().references(() => tutorProfilesTable.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  classLevel: text("class_level"),
  message: text("message"),
  status: requestStatusEnum("status").notNull().default("pending"),
  scheduledDate: text("scheduled_date"),
  budget: numeric("budget", { precision: 10, scale: 2 }),
  teachingMode: requestTeachingModeEnum("teaching_mode"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertRequestSchema = createInsertSchema(requestsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type Request = typeof requestsTable.$inferSelect;
