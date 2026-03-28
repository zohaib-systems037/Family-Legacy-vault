import { pgTable, text, serial, integer, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { familyMembersTable } from "./familyMembers";

export const cvEntryTypeEnum = ["education", "work_experience", "certification", "skill", "personal_info"] as const;

export const cvEntriesTable = pgTable("cv_entries", {
  id: serial("id").primaryKey(),
  familyMemberId: integer("family_member_id").notNull().references(() => familyMembersTable.id, { onDelete: "cascade" }),
  entryType: varchar("entry_type", { length: 50 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  organization: varchar("organization", { length: 500 }),
  startDate: varchar("start_date", { length: 50 }),
  endDate: varchar("end_date", { length: 50 }),
  isCurrent: integer("is_current").default(0),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  details: jsonb("details"),
  sourceDocumentId: integer("source_document_id"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCvEntrySchema = createInsertSchema(cvEntriesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCvEntry = z.infer<typeof insertCvEntrySchema>;
export type CvEntry = typeof cvEntriesTable.$inferSelect;
