import { pgTable, serial, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { familyMembersTable } from "./familyMembers";

export const cvSnapshotsTable = pgTable("cv_snapshots", {
  id: serial("id").primaryKey(),
  familyMemberId: integer("family_member_id").notNull().references(() => familyMembersTable.id, { onDelete: "cascade" }),
  cvData: jsonb("cv_data").notNull(),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

export const insertCvSnapshotSchema = createInsertSchema(cvSnapshotsTable).omit({
  id: true,
  generatedAt: true,
});

export type InsertCvSnapshot = z.infer<typeof insertCvSnapshotSchema>;
export type CvSnapshot = typeof cvSnapshotsTable.$inferSelect;
