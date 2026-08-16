import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
}

export function MultiImageUpload({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    setError("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("bucket", "images");
      form.append("folder", "products");
      const client = getAdminClient();
      const { data } = await client.post("/api/storage/upload", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = data?.data?.url ?? data?.url;
      if (!url) throw new Error("No URL returned");
      onChange([...value, url]);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function removeAt(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">Product Images</label>

      {/* Thumbnails */}
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((url, i) => (
            <div key={i} className="relative">
              <img src={url} alt="" className="h-16 w-16 rounded-lg object-cover border border-border" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium hover:bg-muted disabled:opacity-60"
      >
        {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        {uploading ? "Uploading…" : "Add Image"}
      </button>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
      />
    </div>
  );
}
