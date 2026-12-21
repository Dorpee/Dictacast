"use client";
import { useState } from "react";
import { useDropzone, type Accept } from "react-dropzone";
import { uploadFile, type UploadPurpose } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

/** Compact drag-and-drop uploader used across the admin panel. Calls onUploaded with the public URL. */
export function FileDrop({ purpose, clientId, accept, label, onUploaded }: { purpose: UploadPurpose; clientId: string; accept: Accept; label: string; onUploaded: (url: string | null) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const drop = useDropzone({
    accept,
    maxFiles: 1,
    onDrop: async ([file]) => {
      if (!file) return;
      setBusy(true);
      setError("");
      try {
        const { url } = await uploadFile(file, purpose, clientId);
        if (!url) setError("Saved in memory only (demo mode): connect Supabase to store files.");
        onUploaded(url);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
  });
  return (
    <div>
      <div {...drop.getRootProps()} className={cn("cursor-pointer rounded-xl border-2 border-dashed px-3 py-3 text-center text-xs font-medium transition", drop.isDragActive ? "border-gold bg-gold-50" : "border-line text-muted hover:border-gold")}>
        <input {...drop.getInputProps()} aria-label={label} />
        {busy ? "Uploading…" : label}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
