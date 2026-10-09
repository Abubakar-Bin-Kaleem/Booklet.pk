"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, CheckCircle2, FileText } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function UploadField({
  kind,
  label,
  accept,
  value,
  onChange,
}: {
  kind: "image" | "file";
  label: string;
  accept: string;
  value?: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const { data } = await api.post("/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(data.data.url);
      toast.success(`${label} uploaded`);
    } catch (err: any) {
      toast.error(err.message || "Upload failed (configure Cloudinary).");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border-2 border-dashed p-4 text-left text-sm transition-colors",
          value ? "border-emerald-300 bg-emerald-50/50" : "border-border hover:border-accent/50"
        )}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : value ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : kind === "image" ? (
            <Upload className="h-5 w-5" />
          ) : (
            <FileText className="h-5 w-5" />
          )}
        </span>
        <span className="flex-1">
          <span className="block font-medium text-foreground">{label}</span>
          <span className="block text-xs text-muted-foreground">
            {value ? "Uploaded — click to replace" : `Click to upload (${accept})`}
          </span>
        </span>
      </button>
      {value && kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="preview" className="mt-2 h-28 rounded-lg object-cover" />
      )}
    </div>
  );
}
