import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, documentsTable, familyMembersTable, insertDocumentSchema } from "@workspace/db";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const photosDir = path.join(process.cwd(), "uploads", "photos");
if (!fs.existsSync(photosDir)) {
  fs.mkdirSync(photosDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const photoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, photosDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `photo-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

const photoUpload = multer({
  storage: photoStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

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

router.post("/family-members/:id/documents", upload.single("file"), async (req, res) => {
  try {
    const memberId = parseInt(String(req.params.id), 10);
    if (isNaN(memberId)) {
      res.status(400).json({ error: "Invalid member ID" });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }
    const [member] = await db.select().from(familyMembersTable).where(eq(familyMembersTable.id, memberId));
    if (!member) {
      fs.unlinkSync(req.file.path);
      res.status(404).json({ error: "Family member not found" });
      return;
    }

    const documentType = req.body.documentType || "other";
    const validTypes = ["education", "work_experience", "certification", "skill", "personal", "other"];
    if (!validTypes.includes(documentType)) {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ error: "Invalid document type" });
      return;
    }

    const docData = insertDocumentSchema.parse({
      familyMemberId: memberId,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      filePath: `/api/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      documentType,
      title: req.body.title || null,
      description: req.body.description || null,
      metadata: null,
    });

    const [doc] = await db.insert(documentsTable).values(docData).returning();
    res.status(201).json(doc);
  } catch (err) {
    if (req.file) {
      try { fs.unlinkSync(req.file.path); } catch {}
    }
    req.log.error({ err }, "Failed to upload document");
    res.status(500).json({ error: "Failed to upload document" });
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
    const [doc] = await db
      .select()
      .from(documentsTable)
      .where(and(eq(documentsTable.id, documentId), eq(documentsTable.familyMemberId, memberId)));
    if (!doc) {
      res.status(404).json({ error: "Document not found" });
      return;
    }
    const filePath = path.join(uploadsDir, doc.fileName);
    try { fs.unlinkSync(filePath); } catch {}
    await db.delete(documentsTable).where(eq(documentsTable.id, documentId));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete document");
    res.status(500).json({ error: "Failed to delete document" });
  }
});

router.post("/uploads/photo", photoUpload.single("photo"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No photo file provided" });
    return;
  }
  const url = `/api/uploads/photos/${req.file.filename}`;
  res.status(201).json({ url });
});

router.get("/uploads/photos/:filename", (req, res) => {
  const safeName = path.basename(req.params.filename);
  if (!safeName || safeName === "." || safeName === "..") {
    res.status(400).json({ error: "Invalid filename" });
    return;
  }
  const filePath = path.resolve(photosDir, safeName);
  if (!filePath.startsWith(photosDir + path.sep) && filePath !== photosDir) {
    res.status(403).json({ error: "Access denied" });
    return;
  }
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.sendFile(filePath);
});

router.get("/uploads/:filename", (req, res) => {
  const safeName = path.basename(req.params.filename);
  if (!safeName || safeName === "." || safeName === "..") {
    res.status(400).json({ error: "Invalid filename" });
    return;
  }
  const filePath = path.resolve(uploadsDir, safeName);
  if (!filePath.startsWith(uploadsDir + path.sep) && filePath !== uploadsDir) {
    res.status(403).json({ error: "Access denied" });
    return;
  }
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.sendFile(filePath);
});

export default router;
