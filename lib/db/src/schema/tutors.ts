import { pgTable, serial, integer, text, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const teachingModeEnum = pgEnum("teaching_mode", ["online", "home", "both"]);
export const verificationStatusEnum = pgEnum("verification_status", ["pending", "approved", "rejected"]);

export const tutorProfilesTable = pgTable("tutor_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  bio: text("bio"),
  qualification: text("qualification").notNull(),
  experience: integer("experience").notNull().default(0),
  location: text("location").notNull(),
  teachingMode: teachingModeEnum("teaching_mode").notNull().default("online"),
  hourlyRate: numeric("hourly_rate", { precision: 10, scale: 2 }),
  subjects: text("subjects").array().notNull().default([]),
  classLevels: text("class_levels").array().notNull().default([]),
  demoVideoUrl: text("demo_video_url"),
  verificationStatus: verificationStatusEnum("verification_status").notNull().default("pending"),
  isAvailable: boolean("is_available").notNull().default(true),
  responseRate: numeric("response_rate", { precision: 5, scale: 2 }).default("100"),
  profileViews: integer("profile_views").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTutorProfileSchema = createInsertSchema(tutorProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTutorProfile = z.infer<typeof insertTutorProfileSchema>;
export type TutorProfile = typeof tutorProfilesTable.$inferSelect;
