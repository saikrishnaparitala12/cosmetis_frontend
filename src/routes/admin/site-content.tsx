import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Image, RotateCcw, Save, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { getApiErrorMessage } from "@/lib/api/client";
import { StorageUploadField } from "@/components/StorageUploadField";
import { uploadFileToStorage } from "@/lib/storage/upload";

export const Route = createFileRoute("/admin/site-content")({
  component: AdminSiteContentPage,
});

interface SiteContent {
  id?: string;
  key?: string;
  content?: Record<string, any>;
  organizationName?: string;
  tagline?: string;
  supportEmail?: string;
  supportPhone?: string;
  address?: string;
  hero?: Record<string, any>;
  about?: Record<string, any>;
  footer?: Record<string, any>;
  socials?: Record<string, any>;
  [key: string]: any;
}

const DEFAULT_CONTENT: Record<string, any> = {
  organizationName: "Beauty Boutique",
  tagline: "Discover Your Glow",
  supportEmail: "support@beauty.com",
  supportPhone: "+91-1234567890",
  address: "Mumbai, India",
  hero: { title: "Beauty Redefined", description: "Premium beauty products for you", image: "" },
  about: { title: "About Us", description: "We bring you the best beauty products", mission: "", vision: "", bannerImage: "" },
  footer: { title: "Stay Connected", note: "", image: "", mapImage: "" },
  socials: { facebook: "", instagram: "", youtube: "" },
};

function unwrapContent(data: any): Record<string, any> {
  if (!data) return { ...DEFAULT_CONTENT };
  // Handle both { content: {...} } and flat structure
  if (data.content && typeof data.content === 'object') {
    return { ...DEFAULT_CONTENT, ...data.content };
  }
  // Direct response from /api/site-content with fields
  return { ...DEFAULT_CONTENT, ...data };
}

function AdminSiteContentPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [content, setContent] = useState<Record<string, any>>({ ...DEFAULT_CONTENT });
  const [uploadingKey, setUploadingKey] = useState("");

  const { data: siteData, isLoading } = useQuery({
    queryKey: ["admin", "site-content"],
    queryFn: () => client.get("/api/site-content").then((r) => r.data?.data?.content || r.data?.content || r.data?.data || {}),
  });

  useEffect(() => {
    if (siteData) {
      setContent(unwrapContent(siteData));
    }
  }, [siteData]);

  const saveMutation = useMutation({
    mutationFn: (body: Record<string, any>) => {
      // Check if content exists (has id) - if so update, else create
      return client.post("/api/site-content", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "site-content"] });
    },
  });

  const updateContent = (key: string, value: any) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const updateNested = (section: string, key: string, value: any) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [key]: value },
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await saveMutation.mutateAsync(content);
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  const uploadSiteImage = async (files: File[], target: string) => {
    const file = files[0];
    if (!file) return;
    try {
      setUploadingKey(target);
      const uploaded = await uploadFileToStorage(file, { bucket: "images", folder: "site-content" });
      const [section, key] = target.split(".");
      if (key) {
        updateNested(section, key, uploaded.url);
      } else {
        updateContent(target, uploaded.url);
      }
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploadingKey("");
    }
  };

  const resetForm = () => {
    setContent({ ...DEFAULT_CONTENT });
  };

  const isSaving = saveMutation.isPending;

  return (
    <div>
      <div className='mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
        <div>
          <h1 className='text-2xl font-bold text-foreground'>Site Content</h1>
          <p className='mt-1 text-sm text-muted-foreground'>Edit public website content from one place.</p>
        </div>
        <button
          type='button'
          onClick={resetForm}
          className='inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-muted'
        >
          <RotateCcw className='h-4 w-4' />
          Reset Form
        </button>
      </div>

      {isLoading ? (
        <p className='text-sm text-muted-foreground'>Loading…</p>
      ) : (
        <form onSubmit={handleSubmit} className='max-w-4xl space-y-6'>
          {/* Organization */}
          <Section title='Organization'>
            <div className='grid gap-4 md:grid-cols-2'>
              <Field label='Organization Name'>
                <input
                  value={content.organizationName || ""}
                  onChange={(e) => updateContent("organizationName", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                  required
                />
              </Field>
              <Field label='Tagline'>
                <input
                  value={content.tagline || ""}
                  onChange={(e) => updateContent("tagline", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
              <Field label='Support Email'>
                <input
                  type='email'
                  value={content.supportEmail || ""}
                  onChange={(e) => updateContent("supportEmail", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
              <Field label='Support Phone'>
                <input
                  value={content.supportPhone || ""}
                  onChange={(e) => updateContent("supportPhone", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
              <Field label='Address'>
                <input
                  value={content.address || ""}
                  onChange={(e) => updateContent("address", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
            </div>
          </Section>

          {/* Hero */}
          <Section title='Hero'>
            <div className='space-y-4'>
              <Field label='Title'>
                <input
                  value={content.hero?.title || ""}
                  onChange={(e) => updateNested("hero", "title", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                  required
                />
              </Field>
              <Field label='Description'>
                <textarea
                  value={content.hero?.description || ""}
                  onChange={(e) => updateNested("hero", "description", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary min-h-20'
                  required
                />
              </Field>
              <ImageUploadControl
                label='Hero Background Image'
                value={content.hero?.image || ""}
                loading={uploadingKey === "hero.image"}
                onFiles={(f) => uploadSiteImage(f, "hero.image")}
                onClear={() => updateNested("hero", "image", "")}
              />
            </div>
          </Section>

          {/* About */}
          <Section title='About'>
            <div className='space-y-4'>
              <Field label='Title'>
                <input
                  value={content.about?.title || ""}
                  onChange={(e) => updateNested("about", "title", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
              <Field label='Description'>
                <textarea
                  value={content.about?.description || ""}
                  onChange={(e) => updateNested("about", "description", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary min-h-20'
                />
              </Field>
              <Field label='Mission'>
                <textarea
                  value={content.about?.mission || ""}
                  onChange={(e) => updateNested("about", "mission", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary min-h-16'
                />
              </Field>
              <Field label='Vision'>
                <textarea
                  value={content.about?.vision || ""}
                  onChange={(e) => updateNested("about", "vision", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary min-h-16'
                />
              </Field>
              <ImageUploadControl
                label='About Banner Image'
                value={content.about?.bannerImage || ""}
                loading={uploadingKey === "about.bannerImage"}
                onFiles={(f) => uploadSiteImage(f, "about.bannerImage")}
                onClear={() => updateNested("about", "bannerImage", "")}
              />
            </div>
          </Section>

          {/* Footer & Socials */}
          <Section title='Footer and Socials'>
            <div className='space-y-4'>
              <Field label='Footer Title'>
                <input
                  value={content.footer?.title || ""}
                  onChange={(e) => updateNested("footer", "title", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                />
              </Field>
              <Field label='Footer Note'>
                <textarea
                  value={content.footer?.note || ""}
                  onChange={(e) => updateNested("footer", "note", e.target.value)}
                  className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary min-h-16'
                />
              </Field>
              <div className='grid gap-4 md:grid-cols-2'>
                <ImageUploadControl
                  label='Footer Image'
                  value={content.footer?.image || ""}
                  loading={uploadingKey === "footer.image"}
                  onFiles={(f) => uploadSiteImage(f, "footer.image")}
                  onClear={() => updateNested("footer", "image", "")}
                />
                <ImageUploadControl
                  label='Footer Map Image'
                  value={content.footer?.mapImage || ""}
                  loading={uploadingKey === "footer.mapImage"}
                  onFiles={(f) => uploadSiteImage(f, "footer.mapImage")}
                  onClear={() => updateNested("footer", "mapImage", "")}
                />
              </div>
              <div className='grid gap-4 md:grid-cols-2'>
                <Field label='Facebook'>
                  <input
                    value={content.socials?.facebook || ""}
                    onChange={(e) => updateNested("socials", "facebook", e.target.value)}
                    className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                  />
                </Field>
                <Field label='Instagram'>
                  <input
                    value={content.socials?.instagram || ""}
                    onChange={(e) => updateNested("socials", "instagram", e.target.value)}
                    className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                  />
                </Field>
                <Field label='YouTube'>
                  <input
                    value={content.socials?.youtube || ""}
                    onChange={(e) => updateNested("socials", "youtube", e.target.value)}
                    className='w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary'
                  />
                </Field>
              </div>
            </div>
          </Section>

          {/* Save */}
          <div className='flex items-center gap-3 pb-8'>
            <button
              type='submit'
              disabled={isSaving}
              className='inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-6 py-3 text-sm font-bold text-white hover:bg-[#0095cc] disabled:opacity-60'
            >
              <Save className='h-4 w-4' />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// Sub-components
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className='rounded-xl border border-border bg-card p-6 shadow-sm'>
    <h2 className='mb-5 text-xl font-bold text-foreground'>{title}</h2>
    {children}
  </section>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className='block'>
    <span className='mb-2 block text-sm font-semibold text-muted-foreground'>{label}</span>
    {children}
  </label>
);

const ImageUploadControl: React.FC<{
  label: string;
  value?: string;
  loading?: boolean;
  onFiles: (files: File[]) => void;
  onClear: () => void;
}> = ({ label, value, loading, onFiles, onClear }) => (
  <div className='space-y-3'>
    <StorageUploadField
      accept='image/*'
      label={label}
      helperText='Uploads to Supabase images bucket'
      loading={loading}
      onFiles={onFiles}
    />
    {value ? (
      <div className='relative overflow-hidden rounded-xl border border-border bg-muted'>
        <img src={value} alt={label} className='h-32 w-full object-cover' />
        <button
          type='button'
          onClick={onClear}
          className='absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-red-400 shadow hover:bg-red-50'
        >
          <X className='h-4 w-4' />
        </button>
      </div>
    ) : (
      <div className='flex min-h-20 items-center justify-center rounded-xl border border-dashed border-muted-foreground/20 bg-background text-center text-sm font-semibold text-muted-foreground'>
        <span>
          <Image className='mx-auto mb-2 h-5 w-5 text-primary' />
          No image selected
        </span>
      </div>
    )}
  </div>
);