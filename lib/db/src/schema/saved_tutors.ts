import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { tutorProfilesTable } from "./tutors";

export const savedTutorsTable = pgTable("saved_tutors", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  tutorId: integer("tutor_id").notNull().references(() => tutorProfilesTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type SavedTutor = typeof savedTutorsTable.$inferSelect;
