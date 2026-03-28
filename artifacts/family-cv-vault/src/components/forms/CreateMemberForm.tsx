import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutateFamilyMember, useEditFamilyMember } from "@/hooks/use-family-api";
import { Loader2 } from "lucide-react";
import type { FamilyMember } from "@workspace/api-client-react";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  relationship: z.string().optional(),
  photoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  bio: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  onSuccess: () => void;
  initialData?: FamilyMember;
}

export function CreateMemberForm({ onSuccess, initialData }: Props) {
  const createMutation = useMutateFamilyMember();
  const editMutation = useEditFamilyMember();
  
  const isEditing = !!initialData;
  const isPending = createMutation.isPending || editMutation.isPending;

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name || "",
      relationship: initialData?.relationship || "",
      photoUrl: initialData?.photoUrl || "",
      bio: initialData?.bio || "",
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      dateOfBirth: initialData?.dateOfBirth || "",
      address: initialData?.address || "",
    }
  });

  const onSubmit = (data: FormValues) => {
    // Clean empty strings to undefined
    const cleaned = Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k, v === "" ? undefined : v])
    ) as FormValues;

    if (isEditing) {
      editMutation.mutate({ id: initialData.id, data: cleaned }, { onSuccess });
    } else {
      createMutation.mutate({ data: cleaned }, { onSuccess });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Full Name *</label>
        <input
          {...register("name")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          placeholder="e.g. Jane Doe"
        />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Relationship</label>
          <input
            {...register("relationship")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="e.g. Mother, Son"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Date of Birth</label>
          <input
            type="date"
            {...register("dateOfBirth")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Email</label>
          <input
            type="email"
            {...register("email")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="jane@example.com"
          />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-foreground">Phone</label>
          <input
            {...register("phone")}
            className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="+1 555 123 4567"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Photo URL</label>
        <input
          {...register("photoUrl")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          placeholder="https://example.com/photo.jpg"
        />
        {errors.photoUrl && <p className="text-sm text-destructive">{errors.photoUrl.message}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Short Bio</label>
        <textarea
          {...register("bio")}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
          placeholder="A brief summary..."
        />
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {isPending && <Loader2 size={18} className="animate-spin" />}
          {isEditing ? "Save Changes" : "Create Profile"}
        </button>
      </div>
    </form>
  );
}
