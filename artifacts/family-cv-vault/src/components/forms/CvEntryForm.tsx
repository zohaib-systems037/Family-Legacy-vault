import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAddCvEntry, useEditCvEntry } from "@/hooks/use-family-api";
import { Loader2 } from "lucide-react";
import type { CvEntry } from "@workspace/api-client-react";

const schema = z.object({
  entryType: z.enum(["education", "work_experience", "certification", "skill", "personal_info"]),
  title: z.string().min(1, "Title is required"),
  organization: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isCurrent: z.boolean(),
  description: z.string().optional(),
  location: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  memberId: number;
  initialData?: CvEntry;
  onSuccess: () => void;
}

export function CvEntryForm({ memberId, initialData, onSuccess }: Props) {
  const addMutation = useAddCvEntry();
  const editMutation = useEditCvEntry();
  
  const isEditing = !!initialData;
  const isPending = addMutation.isPending || editMutation.isPending;

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      entryType: (["education","work_experience","certification","skill","personal_info"] as const).includes(initialData?.entryType as never)
        ? (initialData!.entryType as "education" | "work_experience" | "certification" | "skill" | "personal_info")
        : "work_experience",
      title: initialData?.title || "",
      organization: initialData?.organization || "",
      startDate: initialData?.startDate || "",
      endDate: initialData?.endDate || "",
      isCurrent: initialData?.isCurrent === 1,
      description: initialData?.description || "",
      location: initialData?.location || "",
    }
  });

  const isCurrent = watch("isCurrent");

  const onSubmit = (data: FormValues) => {
    const payload = {
      entryType: data.entryType,
      title: data.title,
      organization: data.organization || undefined,
      startDate: data.startDate || undefined,
      endDate: data.isCurrent ? undefined : (data.endDate || undefined),
      isCurrent: data.isCurrent ? 1 : 0,
      description: data.description || undefined,
      location: data.location || undefined,
    };

    if (isEditing) {
      editMutation.mutate({ memberId, entryId: initialData.id, data: payload }, { onSuccess });
    } else {
      addMutation.mutate({ id: memberId, data: payload }, { onSuccess });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Section *</label>
        <select
          {...register("entryType")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
        >
          <option value="work_experience">Work Experience</option>
          <option value="education">Education</option>
          <option value="certification">Certification</option>
          <option value="skill">Skill</option>
          <option value="personal_info">Personal Highlights</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Title / Role *</label>
          <input
            {...register("title")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="e.g. Software Engineer"
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Organization / School</label>
          <input
            {...register("organization")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="e.g. Acme Corp"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Start Date</label>
          <input
            type="month"
            {...register("startDate")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground flex items-center justify-between">
            <span>End Date</span>
            <label className="flex items-center gap-2 cursor-pointer font-normal">
              <input type="checkbox" {...register("isCurrent")} className="accent-primary w-4 h-4 rounded" />
              <span className="text-xs text-muted-foreground">Current</span>
            </label>
          </label>
          <input
            type="month"
            {...register("endDate")}
            disabled={isCurrent}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all disabled:opacity-50"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Location</label>
        <input
          {...register("location")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          placeholder="e.g. New York, NY"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Description</label>
        <textarea
          {...register("description")}
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
          placeholder="Describe responsibilities, achievements, or details..."
        />
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {isPending && <Loader2 size={18} className="animate-spin" />}
          {isEditing ? "Save Entry" : "Add to CV"}
        </button>
      </div>
    </form>
  );
}
