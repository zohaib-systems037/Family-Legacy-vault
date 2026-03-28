import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAddDocument } from "@/hooks/use-family-api";
import { Loader2, UploadCloud } from "lucide-react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

const schema = z.object({
  documentType: z.enum(["education", "work_experience", "certification", "skill", "personal", "other"]),
  title: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  memberId: number;
  onSuccess: () => void;
}

export function UploadDocumentForm({ memberId, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const createMutation = useAddDocument();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { documentType: "other" },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFileError("");
    if (selected && !ALLOWED_TYPES.includes(selected.type)) {
      setFileError("Only PDF, Word documents, and images are allowed.");
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const onSubmit = async (data: FormValues) => {
    if (!file) return;
    setUploadError("");
    setUploading(true);

    try {
      const urlRes = await fetch(`${BASE_URL}/api/storage/uploads/request-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json() as { uploadURL: string; objectPath: string };

      const putRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) throw new Error("Failed to upload file to storage");

      createMutation.mutate({
        id: memberId,
        data: {
          objectPath,
          originalName: file.name,
          mimeType: file.type,
          fileSize: file.size,
          documentType: data.documentType,
          title: data.title || undefined,
          description: data.description || undefined,
        },
      }, { onSuccess });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const isPending = uploading || createMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Select File *</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx,image/*"
          onChange={handleFileChange}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-dashed border-border text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-all cursor-pointer"
          required
        />
        {fileError && <p className="text-sm text-destructive">{fileError}</p>}
        {uploadError && <p className="text-sm text-destructive">{uploadError}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Document Category *</label>
        <select
          {...register("documentType")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
        >
          <option value="education">Education / Diploma</option>
          <option value="work_experience">Work Experience</option>
          <option value="certification">Certification</option>
          <option value="skill">Skill Evidence</option>
          <option value="personal">Personal ID</option>
          <option value="other">Other</option>
        </select>
        {errors.documentType && <p className="text-sm text-destructive">{errors.documentType.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Title (Optional)</label>
        <input
          {...register("title")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          placeholder="e.g. Master's Degree"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Description (Optional)</label>
        <textarea
          {...register("description")}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
          placeholder="Details about this document..."
        />
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={!file || isPending}
          className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {isPending ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
          {uploading ? "Uploading…" : "Upload to Vault"}
        </button>
      </div>
    </form>
  );
}
