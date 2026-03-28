import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, familyMembersTable, insertFamilyMemberSchema } from "@workspace/db";
import {
  CreateFamilyMemberBody,
  GetFamilyMemberParams,
  UpdateFamilyMemberBody,
  UpdateFamilyMemberParams,
  DeleteFamilyMemberParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/family-members", async (req, res) => {
  try {
    const members = await db.select().from(familyMembersTable).orderBy(familyMembersTable.name);
    res.json(members);
  } catch (err) {
    req.log.error({ err }, "Failed to list family members");
    res.status(500).json({ error: "Failed to list family members" });
  }
});

router.post("/family-members", async (req, res) => {
  try {
    const parsed = CreateFamilyMemberBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const data = insertFamilyMemberSchema.parse(parsed.data);
    const [member] = await db.insert(familyMembersTable).values(data).returning();
    res.status(201).json(member);
  } catch (err) {
    req.log.error({ err }, "Failed to create family member");
    res.status(500).json({ error: "Failed to create family member" });
  }
});

router.get("/family-members/:id", async (req, res) => {
  try {
    const { id } = GetFamilyMemberParams.parse(req.params);
    const [member] = await db.select().from(familyMembersTable).where(eq(familyMembersTable.id, id));
    if (!member) {
      res.status(404).json({ error: "Family member not found" });
      return;
    }
    res.json(member);
  } catch (err) {
    req.log.error({ err }, "Failed to get family member");
    res.status(500).json({ error: "Failed to get family member" });
  }
});

router.put("/family-members/:id", async (req, res) => {
  try {
    const { id } = UpdateFamilyMemberParams.parse(req.params);
    const parsed = UpdateFamilyMemberBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const data = insertFamilyMemberSchema.parse(parsed.data);
    const [member] = await db
      .update(familyMembersTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(familyMembersTable.id, id))
      .returning();
    if (!member) {
      res.status(404).json({ error: "Family member not found" });
      return;
    }
    res.json(member);
  } catch (err) {
    req.log.error({ err }, "Failed to update family member");
    res.status(500).json({ error: "Failed to update family member" });
  }
});

router.delete("/family-members/:id", async (req, res) => {
  try {
    const { id } = DeleteFamilyMemberParams.parse(req.params);
    const [deleted] = await db
      .delete(familyMembersTable)
      .where(eq(familyMembersTable.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Family member not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete family member");
    res.status(500).json({ error: "Failed to delete family member" });
  }
});

export default router;
