import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAddDocument } from "@/hooks/use-family-api";
import { Loader2, UploadCloud } from "lucide-react";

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
  const uploadMutation = useAddDocument();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { documentType: "other" }
  });

  const onSubmit = (data: FormValues) => {
    if (!file) return;
    uploadMutation.mutate({
      id: memberId,
      data: {
        file,
        documentType: data.documentType,
        title: data.title || undefined,
        description: data.description || undefined,
      }
    }, { onSuccess });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Select File *</label>
        <div className="relative">
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-dashed border-border text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-all cursor-pointer"
            required
          />
        </div>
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
          disabled={!file || uploadMutation.isPending}
          className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {uploadMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
          Upload to Vault
        </button>
      </div>
    </form>
  );
}
