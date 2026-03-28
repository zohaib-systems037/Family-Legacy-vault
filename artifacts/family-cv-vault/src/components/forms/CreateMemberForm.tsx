import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutateFamilyMember, useEditFamilyMember } from "@/hooks/use-family-api";
import { Camera, Loader2, X } from "lucide-react";
import type { FamilyMember } from "@workspace/api-client-react";
import { getInitials } from "@/lib/utils";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  relationship: z.string().optional(),
  photoUrl: z.string().optional(),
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

  const [photoPreview, setPhotoPreview] = useState<string>(initialData?.photoUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name ?? "",
      relationship: initialData?.relationship ?? "",
      photoUrl: initialData?.photoUrl ?? "",
      bio: initialData?.bio ?? "",
      email: initialData?.email ?? "",
      phone: initialData?.phone ?? "",
      dateOfBirth: initialData?.dateOfBirth ?? "",
      address: initialData?.address ?? "",
    }
  });

  const nameValue = watch("name");

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploading(true);

    const local = URL.createObjectURL(file);
    setPhotoPreview(local);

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
      if (!putRes.ok) throw new Error("Failed to upload photo");

      const serveUrl = `${BASE_URL}/api/storage${objectPath}`;
      setValue("photoUrl", serveUrl, { shouldValidate: true });
      setPhotoPreview(serveUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
      setPhotoPreview(initialData?.photoUrl ?? "");
      setValue("photoUrl", initialData?.photoUrl ?? "");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const clearPhoto = () => {
    setPhotoPreview("");
    setValue("photoUrl", "");
    setUploadError("");
  };

  const onSubmit = (data: FormValues) => {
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
      <div className="flex flex-col items-center gap-2 pb-2">
        <div className="relative group">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="relative w-24 h-24 rounded-full overflow-hidden bg-primary/10 border-2 border-dashed border-primary/40 hover:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all group-hover:border-primary"
            aria-label="Upload profile photo"
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="flex flex-col items-center justify-center w-full h-full gap-1">
                <span className="text-2xl font-bold text-primary/60">
                  {nameValue ? getInitials(nameValue) : "?"}
                </span>
              </span>
            )}

            <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
              {uploading ? (
                <Loader2 size={22} className="text-white animate-spin" />
              ) : (
                <>
                  <Camera size={18} className="text-white" />
                  <span className="text-white text-[10px] mt-1 font-medium">
                    {photoPreview ? "Change" : "Upload"}
                  </span>
                </>
              )}
            </span>
          </button>

          {photoPreview && !uploading && (
            <button
              type="button"
              onClick={clearPhoto}
              className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-destructive text-white flex items-center justify-center shadow hover:bg-destructive/80 transition-colors"
              aria-label="Remove photo"
            >
              <X size={12} />
            </button>
          )}
        </div>

        <span className="text-xs text-muted-foreground">
          {uploading ? "Uploading…" : "Click to upload a profile photo"}
        </span>
        {uploadError && (
          <p className="text-xs text-destructive">{uploadError}</p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handlePhotoSelect}
        />
        <input type="hidden" {...register("photoUrl")} />
      </div>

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
        <label className="text-sm font-medium text-foreground">Address</label>
        <input
          {...register("address")}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
          placeholder="e.g. 123 Main St, New York, NY"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-foreground">Short Bio</label>
        <textarea
          {...register("bio")}
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
          placeholder="A brief summary…"
        />
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isPending || uploading}
          className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {isPending && <Loader2 size={18} className="animate-spin" />}
          {isEditing ? "Save Changes" : "Create Profile"}
        </button>
      </div>
    </form>
  );
}
