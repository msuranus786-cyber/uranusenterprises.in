"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  availabilityOptions,
  productImageUrl,
  productSeo,
  slugify,
  type ProductFaq,
  type ProductSpec,
} from "@/lib/product-shared";
import {
  addProductImage,
  removeProductDatasheet,
  saveProduct,
  setProductDatasheet,
  syncProductImages,
} from "./actions";

const MAX_IMAGES = 8;
const MAX_PDF_BYTES = 4 * 1024 * 1024;

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const smallBtn =
  "rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-40";

type FormImage = { key: string; id?: number; blob?: Blob; url: string; alt: string };

type ProductData = {
  id: number;
  slug: string;
  name: string;
  category: string;
  modelNumber: string | null;
  summary: string;
  description: string;
  price: number | null;
  availability: string;
  features: string[];
  applications: string[];
  specs: ProductSpec[];
  faqs: ProductFaq[];
  seoTitle: string | null;
  seoDescription: string | null;
  serviceSlug: string | null;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  images: { id: number; alt: string }[];
  datasheet: { id: number; fileName: string } | null;
};

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);

/** "Battery: 18,000 mAh", or two columns copied from a spreadsheet. */
function parseSpecs(text: string): ProductSpec[] {
  return text
    .split("\n")
    .map((l) => l.trim().match(/^(.+?)\s*(?:\t|:|\s\|\s)\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => ({ label: m[1].trim(), value: m[2].trim() }));
}

/** Shrink in the browser first: phone photos are larger than the upload limit. */
async function shrink(file: File, maxDim = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Failed"))), "image/jpeg", 0.9),
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function ProductForm({
  product,
  services,
  categories,
}: {
  product?: ProductData;
  services: { slug: string; title: string }[];
  categories: string[];
}) {
  const router = useRouter();
  // Kept in state so a retry after a failed photo upload updates the product
  // that was just created instead of creating a second one.
  const [id, setId] = useState<number | null>(product?.id ?? null);

  const [form, setForm] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    category: product?.category ?? "",
    modelNumber: product?.modelNumber ?? "",
    summary: product?.summary ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    availability: product?.availability ?? "enquire",
    features: product?.features.join("\n") ?? "",
    applications: product?.applications.join("\n") ?? "",
    seoTitle: product?.seoTitle ?? "",
    seoDescription: product?.seoDescription ?? "",
    serviceSlug: product?.serviceSlug ?? "",
    sortOrder: String(product?.sortOrder ?? 0),
    published: product?.published ?? true,
    featured: product?.featured ?? true,
  });
  const [slugEdited, setSlugEdited] = useState(!!product);
  const [specs, setSpecs] = useState<ProductSpec[]>(product?.specs ?? [{ label: "", value: "" }]);
  const [faqs, setFaqs] = useState<ProductFaq[]>(product?.faqs ?? [{ q: "", a: "" }]);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [paste, setPaste] = useState("");
  const [images, setImages] = useState<FormImage[]>(
    product?.images.map((i) => ({
      key: `saved-${i.id}`,
      id: i.id,
      alt: i.alt,
      url: productImageUrl(i, product.slug, "thumb"),
    })) ?? [],
  );
  const [sheet, setSheet] = useState<{ name: string; file?: File } | null>(
    product?.datasheet ? { name: product.datasheet.fileName } : null,
  );
  const [sheetChanged, setSheetChanged] = useState(false);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const busy = status !== "";

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setDirty(true);
    setFields((f) => ({ ...f, [key]: "", ...(key === "name" ? { slug: "" } : {}) }));
    setForm((f) => ({
      ...f,
      [key]: value,
      ...(key === "name" && !slugEdited ? { slug: slugify(String(value)) } : {}),
    }));
  }
  const bind = (key: Exclude<keyof typeof form, "published" | "featured">) => ({
    id: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      set(key, e.target.value),
    className: `${inputClass} ${fields[key] ? "border-red-400" : ""}`,
  });

  function editRow<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, index: number, patch: Partial<T>) {
    setDirty(true);
    setter((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }
  function dropRow<T>(setter: React.Dispatch<React.SetStateAction<T[]>>, index: number) {
    setDirty(true);
    setter((rows) => rows.filter((_, i) => i !== index));
  }

  async function addImages(list: FileList | null) {
    if (!list?.length) return;
    setError("");
    setDirty(true);
    const files = Array.from(list).slice(0, MAX_IMAGES - images.length);
    for (const file of files) {
      try {
        const blob = await shrink(file);
        setImages((prev) => [
          ...prev,
          { key: crypto.randomUUID(), blob, url: URL.createObjectURL(blob), alt: "" },
        ]);
      } catch {
        setError(`“${file.name}” couldn't be read as a photo. Please use a JPG or PNG.`);
      }
    }
  }
  function moveImage(index: number, by: number) {
    setDirty(true);
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setFields({});
    setStatus("Saving…");

    try {
      const saved = await saveProduct(id, {
        name: form.name,
        slug: form.slug,
        category: form.category,
        modelNumber: form.modelNumber,
        summary: form.summary,
        description: form.description,
        price: form.price.trim() === "" ? null : Number(form.price.replace(/[,\s₹]/g, "")),
        availability: form.availability as (typeof availabilityOptions)[number]["value"],
        features: lines(form.features),
        applications: lines(form.applications),
        specs: specs.filter((s) => s.label.trim() || s.value.trim()),
        faqs: faqs.filter((f) => f.q.trim() || f.a.trim()),
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        serviceSlug: form.serviceSlug,
        published: form.published,
        featured: form.featured,
        sortOrder: Number(form.sortOrder || 0),
      });
      if (!saved.ok) {
        setFields(saved.fields ?? {});
        setError(saved.error);
        return;
      }
      setId(saved.id);

      const current = [...images];
      const total = current.filter((i) => i.blob).length;
      let done = 0;

      // Remove deleted photos first so they don't count towards the limit.
      const keep = () =>
        current.filter((i) => i.id !== undefined).map((i) => ({ id: i.id!, alt: i.alt || form.name }));
      const first = await syncProductImages(saved.id, keep());
      if (!first.ok) {
        setError(first.error);
        return;
      }
      for (const [index, img] of current.entries()) {
        if (!img.blob) continue;
        setStatus(`Uploading photo ${++done} of ${total}…`);
        const fd = new FormData();
        fd.set("file", img.blob, "photo.jpg");
        fd.set("alt", img.alt || form.name);
        const res = await addProductImage(saved.id, fd);
        if (!res.ok) {
          setError(`The product was saved, but a photo failed: ${res.error}`);
          return;
        }
        current[index] = { ...img, id: res.id, blob: undefined };
        setImages([...current]);
      }
      if (total > 0) await syncProductImages(saved.id, keep());

      if (sheetChanged) {
        setStatus("Saving datasheet…");
        let res;
        if (sheet?.file) {
          const fd = new FormData();
          fd.set("file", sheet.file);
          res = await setProductDatasheet(saved.id, fd);
        } else {
          res = await removeProductDatasheet(saved.id);
        }
        if (!res.ok) {
          setError(`The product was saved, but the datasheet failed: ${res.error}`);
          return;
        }
        setSheetChanged(false);
      }

      setDirty(false);
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Something went wrong while saving. Check your internet connection and try again.");
    } finally {
      setStatus("");
    }
  }

  const seo = productSeo({
    name: form.name || "Product name",
    summary: form.summary || "The short summary appears here.",
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
  });
  const checks = [
    { ok: images.length > 0, text: "At least one photo" },
    { ok: form.summary.trim().length >= 80, text: "Summary says what it is and who it is for" },
    { ok: specs.filter((s) => s.label && s.value).length >= 5, text: "5 or more specifications" },
    { ok: faqs.filter((f) => f.q && f.a).length >= 3, text: "3 or more customer questions answered" },
    { ok: form.price.trim() !== "", text: "Price added (Google can then show it in results)" },
    { ok: seo.title.length <= 60, text: "Google title is 60 characters or fewer" },
  ];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-6">
        {error && (
          <div ref={errorRef} role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Section title="Basic details">
          <Field label="Product name" htmlFor="name" error={fields.name} hint="Use the words customers search for, e.g. “4-Lens 4G Solar Security Camera”.">
            <input {...bind("name")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category" htmlFor="category" error={fields.category} hint="Products are grouped by category.">
              <input {...bind("category")} list="product-categories" placeholder="Solar CCTV Cameras" />
              <datalist id="product-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Related service" htmlFor="serviceSlug" error={fields.serviceSlug} hint="Also shows the product on that service page.">
              <select {...bind("serviceSlug")}>
                <option value="">None</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Model number (optional)" htmlFor="modelNumber" error={fields.modelNumber}>
              <input {...bind("modelNumber")} />
            </Field>
            <Field label="Price in ₹ (optional)" htmlFor="price" error={fields.price} hint="Leave empty to show “Price on request”.">
              <input {...bind("price")} inputMode="numeric" placeholder="e.g. 12999" />
            </Field>
            <Field label="Stock" htmlFor="availability" error={fields.availability}>
              <select {...bind("availability")}>
                {availabilityOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={`Short summary (${form.summary.length}/400)`} htmlFor="summary" error={fields.summary} hint="One or two sentences: what it is, how it works, who it is for. Shown first on the page, and what Google and AI assistants usually quote.">
            <textarea {...bind("summary")} rows={3} />
          </Field>
          <Field label="Full description" htmlFor="description" error={fields.description} hint="Leave an empty line between paragraphs.">
            <textarea {...bind("description")} rows={7} />
          </Field>
        </Section>

        <Section title="Photos" hint={`Up to ${MAX_IMAGES}. The first photo is the main one. Real photos on a plain background work best.`}>
          {images.length > 0 && (
            <ul className="space-y-3">
              {images.map((img, i) => (
                <li key={img.key} className="flex items-center gap-4 rounded-lg border border-slate-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview or pre-sized thumbnail */}
                  <img src={img.url} alt="" className="h-20 w-20 shrink-0 rounded-md bg-slate-50 object-contain" />
                  <div className="min-w-0 flex-1">
                    <label className="block text-xs font-medium text-slate-600">
                      {i === 0 ? "Main photo: " : ""}describe what it shows
                      <input
                        value={img.alt}
                        onChange={(e) => editRow(setImages, i, { alt: e.target.value })}
                        placeholder="e.g. Front view showing four lenses and two solar panels"
                        className={`${inputClass} mt-1 font-normal`}
                      />
                    </label>
                    <div className="mt-2 flex gap-2">
                      <button type="button" className={smallBtn} disabled={i === 0} onClick={() => moveImage(i, -1)}>Move up</button>
                      <button type="button" className={smallBtn} disabled={i === images.length - 1} onClick={() => moveImage(i, 1)}>Move down</button>
                      <button type="button" className={`${smallBtn} text-red-600`} onClick={() => dropRow(setImages, i)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {images.length < MAX_IMAGES && (
            <Field label="Add photos" htmlFor="photos">
              <input
                id="photos"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  void addImages(e.target.files);
                  e.target.value = "";
                }}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
              />
            </Field>
          )}
        </Section>

        <Section title="Specifications" hint="Only add what the supplier has confirmed.">
          {fields.specs && <p className="text-xs font-medium text-red-600">{fields.specs}</p>}
          <div className="space-y-2">
            {specs.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label={`Specification ${i + 1} name`} value={s.label} onChange={(e) => editRow(setSpecs, i, { label: e.target.value })} placeholder="Battery capacity" className={`${inputClass} max-w-[40%]`} />
                <input aria-label={`Specification ${i + 1} value`} value={s.value} onChange={(e) => editRow(setSpecs, i, { value: e.target.value })} placeholder="18,000 mAh" className={inputClass} />
                <button type="button" aria-label={`Remove specification ${i + 1}`} className={smallBtn} onClick={() => dropRow(setSpecs, i)}>✕</button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" className={smallBtn} onClick={() => setSpecs((r) => [...r, { label: "", value: "" }])}>+ Add row</button>
            <button type="button" className={smallBtn} onClick={() => setPasteOpen((v) => !v)}>Paste a list</button>
          </div>
          {pasteOpen && (
            <div>
              <label htmlFor="paste" className="mb-1 block text-sm font-medium text-slate-700">
                One per line, like “Battery: 18,000 mAh”, or two columns copied from Excel
              </label>
              <textarea id="paste" value={paste} onChange={(e) => setPaste(e.target.value)} rows={6} className={inputClass} />
              <button
                type="button"
                className={`${smallBtn} mt-2`}
                onClick={() => {
                  const parsed = parseSpecs(paste);
                  if (!parsed.length) return;
                  setDirty(true);
                  setSpecs((r) => [...r.filter((s) => s.label || s.value), ...parsed]);
                  setPaste("");
                  setPasteOpen(false);
                }}
              >
                Add these
              </button>
            </div>
          )}
        </Section>

        <Section title="Features and uses">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Key features" htmlFor="features" error={fields.features} hint="One per line">
              <textarea {...bind("features")} rows={7} />
            </Field>
            <Field label="Where it is used" htmlFor="applications" error={fields.applications} hint="One per line, e.g. Farms, Warehouses">
              <textarea {...bind("applications")} rows={7} />
            </Field>
          </div>
        </Section>

        <Section title="Customer questions" hint="Questions buyers really ask, each with a direct answer in the first sentence. These help the page appear in AI answers.">
          {fields.faqs && <p className="text-xs font-medium text-red-600">{fields.faqs}</p>}
          {faqs.map((f, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-slate-200 p-3">
              <input aria-label={`Question ${i + 1}`} value={f.q} onChange={(e) => editRow(setFaqs, i, { q: e.target.value })} placeholder="Does it need Wi-Fi?" className={inputClass} />
              <textarea aria-label={`Answer ${i + 1}`} value={f.a} onChange={(e) => editRow(setFaqs, i, { a: e.target.value })} rows={2} placeholder="No. It uses a 4G SIM card." className={inputClass} />
              <button type="button" className={`${smallBtn} text-red-600`} onClick={() => dropRow(setFaqs, i)}>Remove</button>
            </div>
          ))}
          <button type="button" className={smallBtn} onClick={() => setFaqs((r) => [...r, { q: "", a: "" }])}>+ Add question</button>
        </Section>

        <Section title="Datasheet (optional)" hint="A PDF under 4 MB that customers can download. Check it is ready for customers to read.">
          {sheet ? (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <span className="truncate text-slate-700">{sheet.name}</span>
              <button type="button" className={`${smallBtn} text-red-600`} onClick={() => { setSheet(null); setSheetChanged(true); setDirty(true); }}>Remove</button>
            </div>
          ) : (
            <Field label="Add PDF" htmlFor="datasheet">
              <input
                id="datasheet"
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > MAX_PDF_BYTES) {
                    setError("The PDF must be under 4 MB.");
                    return;
                  }
                  setSheet({ name: file.name, file });
                  setSheetChanged(true);
                  setDirty(true);
                }}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
              />
            </Field>
          )}
        </Section>

        <Section title="Google listing" hint="Optional. If left empty, the product name and summary are used.">
          <Field label={`Google title (${seo.title.length}/60)`} htmlFor="seoTitle" error={fields.seoTitle}>
            <input {...bind("seoTitle")} placeholder={form.name} />
          </Field>
          <Field label={`Google description (${seo.description.length}/160)`} htmlFor="seoDescription" error={fields.seoDescription}>
            <textarea {...bind("seoDescription")} rows={3} />
          </Field>
          <Field label="Web address" htmlFor="slug" error={fields.slug} hint={product ? "If you change this, the old address will forward to the new one." : "Filled in from the product name."}>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <span className="shrink-0">/products/</span>
              <input
                {...bind("slug")}
                onChange={(e) => {
                  setSlugEdited(true);
                  set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                }}
              />
            </div>
          </Field>
        </Section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <label className="flex items-start gap-2.5">
            <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
            <span className="text-sm font-medium text-slate-700">Show on website</span>
          </label>
          <label className="mt-3 flex items-start gap-2.5">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300" />
            <span className="text-sm font-medium text-slate-700">Also show on the home page</span>
          </label>
          <div className="mt-4">
            <Field label="Position in list" htmlFor="sortOrder" error={fields.sortOrder} hint="Lower numbers come first.">
              <input {...bind("sortOrder")} type="number" min={0} />
            </Field>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-5 w-full rounded-lg bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
          >
            {status || (product ? "Save changes" : "Save product")}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Google preview</h2>
          <div className="mt-3 text-sm">
            <p className="truncate text-xs text-slate-500">uranusenterprises.in › products › {form.slug || "…"}</p>
            <p className="mt-1 line-clamp-2 text-base leading-snug text-[#1a0dab]">{seo.title}</p>
            <p className="mt-1 line-clamp-3 text-slate-600">{seo.description}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Search checklist</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {checks.map((c) => (
              <li key={c.text} className={`flex gap-2 ${c.ok ? "text-slate-600" : "text-slate-900"}`}>
                <span aria-hidden className={c.ok ? "text-green-600" : "text-amber-500"}>{c.ok ? "✓" : "○"}</span>
                <span>{c.text}<span className="sr-only">{c.ok ? " (done)" : " (to do)"}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </form>
  );
}
