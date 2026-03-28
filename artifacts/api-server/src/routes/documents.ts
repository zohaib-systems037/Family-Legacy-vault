import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, documentsTable, familyMembersTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/family-members/:id/documents", async (req, res) => {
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
    const docs = await db
      .select()
      .from(documentsTable)
      .where(eq(documentsTable.familyMemberId, memberId))
      .orderBy(documentsTable.createdAt);
    res.json(docs);
  } catch (err) {
    req.log.error({ err }, "Failed to list documents");
    res.status(500).json({ error: "Failed to list documents" });
  }
});

router.post("/family-members/:id/documents", async (req, res) => {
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

    const { objectPath, originalName, mimeType, fileSize, documentType, title, description } = req.body as {
      objectPath: string;
      originalName: string;
      mimeType: string;
      fileSize: number;
      documentType: string;
      title?: string;
      description?: string;
    };

    if (!objectPath || !originalName || !mimeType || !fileSize || !documentType) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const validTypes = ["education", "work_experience", "certification", "skill", "personal", "other"];
    if (!validTypes.includes(documentType)) {
      res.status(400).json({ error: "Invalid document type" });
      return;
    }

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedMimeTypes.includes(mimeType)) {
      res.status(400).json({ error: "Invalid file type. Only PDF, Word documents, and images are allowed." });
      return;
    }

    const objectId = objectPath.replace(/^\/objects\//, "");

    const [doc] = await db.insert(documentsTable).values({
      familyMemberId: memberId,
      fileName: objectId,
      originalName,
      mimeType,
      filePath: objectPath,
      fileSize,
      documentType,
      title: title || null,
      description: description || null,
    }).returning();

    res.status(201).json(doc);
  } catch (err) {
    req.log.error({ err }, "Failed to create document");
    res.status(500).json({ error: "Failed to create document" });
  }
});

router.delete("/family-members/:memberId/documents/:documentId", async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.memberId), 10);
    const documentId = parseInt(String(req.params.documentId), 10);
    if (isNaN(memberId) || isNaN(documentId)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const [deleted] = await db
      .delete(documentsTable)
      .where(and(eq(documentsTable.id, documentId), eq(documentsTable.familyMemberId, memberId)))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Document not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete document");
    res.status(500).json({ error: "Failed to delete document" });
  }
});

export default router;
