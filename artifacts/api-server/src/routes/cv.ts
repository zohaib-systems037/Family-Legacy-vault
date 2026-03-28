import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cvEntriesTable, familyMembersTable, documentsTable, insertCvEntrySchema } from "@workspace/db";
import {
  CreateCvEntryBody,
  UpdateCvEntryBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/family-members/:id/cv-entries", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.id), 10);
    if (isNaN(memberId)) {
      res.status(400).json({ error: "Invalid member ID" });
      return;
    }
    const entries = await db
      .select()
      .from(cvEntriesTable)
      .where(eq(cvEntriesTable.familyMemberId, memberId))
      .orderBy(cvEntriesTable.entryType, cvEntriesTable.sortOrder);
    res.json(entries);
  } catch (err) {
    req.log.error({ err }, "Failed to list CV entries");
    res.status(500).json({ error: "Failed to list CV entries" });
  }
});

router.post("/family-members/:id/cv-entries", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.id), 10);
    if (isNaN(memberId)) {
      res.status(400).json({ error: "Invalid member ID" });
      return;
    }
    const [member] = await db.select().from(familyMembersTable).where(eq(familyMembersTable.id, memberId));
    if (!member) {
      res.status(404).json({ error: "Family member not found" });
      return;
    }
    const parsed = CreateCvEntryBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const entryData = insertCvEntrySchema.parse({ ...parsed.data, familyMemberId: memberId });
    const [entry] = await db.insert(cvEntriesTable).values(entryData).returning();
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create CV entry");
    res.status(500).json({ error: "Failed to create CV entry" });
  }
});

router.put("/family-members/:memberId/cv-entries/:entryId", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.memberId), 10);
    const entryId = parseInt(String(req.params.entryId), 10);
    if (isNaN(memberId) || isNaN(entryId)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const parsed = UpdateCvEntryBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [entry] = await db
      .update(cvEntriesTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(and(eq(cvEntriesTable.id, entryId), eq(cvEntriesTable.familyMemberId, memberId)))
      .returning();
    if (!entry) {
      res.status(404).json({ error: "CV entry not found" });
      return;
    }
    res.json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to update CV entry");
    res.status(500).json({ error: "Failed to update CV entry" });
  }
});

router.delete("/family-members/:memberId/cv-entries/:entryId", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.memberId), 10);
    const entryId = parseInt(String(req.params.entryId), 10);
    if (isNaN(memberId) || isNaN(entryId)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const [deleted] = await db
      .delete(cvEntriesTable)
      .where(and(eq(cvEntriesTable.id, entryId), eq(cvEntriesTable.familyMemberId, memberId)))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "CV entry not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete CV entry");
    res.status(500).json({ error: "Failed to delete CV entry" });
  }
});

router.get("/family-members/:id/cv", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.id), 10);
    if (isNaN(memberId)) {
      res.status(400).json({ error: "Invalid member ID" });
      return;
    }
    const [member] = await db.select().from(familyMembersTable).where(eq(familyMembersTable.id, memberId));
    if (!member) {
      res.status(404).json({ error: "Family member not found" });
      return;
    }
    const [entries, documents] = await Promise.all([
      db.select().from(cvEntriesTable)
        .where(eq(cvEntriesTable.familyMemberId, memberId))
        .orderBy(cvEntriesTable.entryType, cvEntriesTable.sortOrder),
      db.select().from(documentsTable)
        .where(eq(documentsTable.familyMemberId, memberId))
        .orderBy(documentsTable.createdAt),
    ]);
    res.json({ member, entries, documents });
  } catch (err) {
    req.log.error({ err }, "Failed to get CV");
    res.status(500).json({ error: "Failed to get CV" });
  }
});

export default router;
