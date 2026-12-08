import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Search,
  Globe,
  Code2,
  Save,
  Trash2,
  Plus,
  Image as ImageIcon,
  ExternalLink,
  Loader2,
  FileText,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPut,
  errorMessage,
} from "@/libs/api";

import { AdminOnly } from "@/components/admin/AdminLayout";
import { Field } from "@/components/admin/Field";

const DEFAULT_OG_IMAGE = "/og-image.png";

const blank = {
  path: "/",
  pageKey: "",
  title: "",
  description: "",
  focusKeywords: [],
  metaKeywords: [],
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  schema: {
    "@context": "https://schema.org",
    "@type": "WebPage",
  },
  noindex: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200";

const textareaClass =
  "w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200";

const cardClass =
  "rounded-2xl border border-gray-200 bg-white shadow-sm";

function SectionCard({ icon: Icon, title, description, children, action }) {
  return (
    <section className={cardClass}>
      <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
            <Icon className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-950">
              {title}
            </h2>

            <p className="mt-1 text-sm leading-5 text-gray-500">
              {description}
            </p>
          </div>
        </div>

        {action}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function SeoInner() {
  const qc = useQueryClient();

  const pages = useQuery({
    queryKey: ["seo-pages"],
    queryFn: () => apiGet("/admin/seo/pages"),
  });

  const tags = useQuery({
    queryKey: ["seo-tags"],
    queryFn: () => apiGet("/admin/seo/tags"),
  });

  const [form, setForm] = useState(blank);

  const [tagForm, setTagForm] = useState({
    head_html: "",
    body_html: "",
  });

  useEffect(() => {
    if (tags.data) {
      setTagForm({
        head_html: tags.data.head_html || "",
        body_html: tags.data.body_html || "",
      });
    }
  }, [tags.data]);

  const isDynamicPage = /^\/(story|stories|post|posts)\//i.test(
    form.path || ""
  );

  const previewImage =
    form.ogImage || (!isDynamicPage ? DEFAULT_OG_IMAGE : "");

  const save = useMutation({
    mutationFn: () => apiPut("/admin/seo/pages", form),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
      toast.success("SEO page saved successfully");
    },

    onError: (error) => {
      toast.error(errorMessage(error, "Could not save SEO page"));
    },
  });

  const seed = useMutation({
    mutationFn: () => apiGet("/admin/seo/seed"),

    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
      toast.success(`${response.seeded} normal pages seeded`);
    },

    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });

  const remove = useMutation({
    mutationFn: (path) =>
      apiDelete(
        `/admin/seo/pages/${encodeURIComponent(path.replace(/^\//, ""))}`
      ),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seo-pages"] });
      toast.success("SEO entry deleted");
    },

    onError: (error) => {
      toast.error(errorMessage(error, "Could not delete SEO entry"));
    },
  });

  const saveTags = useMutation({
    mutationFn: () => apiPut("/admin/seo/tags", tagForm),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seo-tags"] });
      toast.success("Tracking tags saved successfully");
    },

    onError: (error) => {
      toast.error(errorMessage(error, "Could not save tracking tags"));
    },
  });

  const updateField = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const field = (key, label, help = "", placeholder = "") => (
    <Field label={label} help={help}>
      <input
        className={inputClass}
        value={form[key] ?? ""}
        placeholder={placeholder}
        onChange={(e) => updateField(key, e.target.value)}
        data-testid={`seo-${key}-input`}
      />
    </Field>
  );

  const area = (key, label, help = "") => (
    <Field label={label} help={help}>
      <textarea
        rows={3}
        className={textareaClass}
        value={
          Array.isArray(form[key])
            ? form[key].join(", ")
            : typeof form[key] === "object"
              ? JSON.stringify(form[key], null, 2)
              : form[key] || ""
        }
        onChange={(e) => {
          let value = e.target.value;

          if (["focusKeywords", "metaKeywords"].includes(key)) {
            value = value
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean);
          } else if (key === "schema") {
            try {
              value = JSON.parse(value);
            } catch {
              return;
            }
          }

          updateField(key, value);
        }}
        data-testid={`seo-${key}-input`}
      />
    </Field>
  );

  const selectPage = (page) => {
    setForm({
      ...blank,
      ...page,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const clearForm = () => {
    setForm(blank);
  };

  const handleDelete = (path) => {
    if (window.confirm(`Are you sure you want to delete SEO settings for ${path}?`)) {
      remove.mutate(path);
    }
  };

  const pageList = pages.data || [];

  return (
    <div className="space-y-7" data-testid="seo-manager-page">
      {/* HEADER */}
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-500">
            Search Visibility
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            SEO Manager
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-500">
            Manage page metadata, social sharing previews, structured data and search engine tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => seed.mutate()}
          disabled={seed.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition hover:border-black hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {seed.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Globe className="size-4" />
          )}

          {seed.isPending ? "Seeding..." : "Seed normal pages"}
        </button>
      </div>

      {/* QUICK STATS */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex size-12 items-center justify-center rounded-xl bg-gray-100">
            <FileText className="size-6 text-gray-800" />
          </div>

          <div>
            <p className="text-sm text-gray-500">Saved SEO Pages</p>
            <p className="mt-1 text-2xl font-bold text-gray-950">
              {pages.isLoading ? "..." : pageList.length}
            </p>
          </div>
        </div>

        <div className={`${cardClass} flex items-center gap-4 p-5`}>
          <div className="flex size-12 items-center justify-center rounded-xl bg-gray-100">
            <Search className="size-6 text-gray-800" />
          </div>

          <div>
            <p className="text-sm text-gray-500">Current Page</p>
            <p className="mt-1 max-w-48 truncate text-lg font-bold text-gray-950">
              {form.path || "/"}
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* PAGE SEO FORM */}
        <SectionCard
          icon={Search}
          title="Page SEO"
          description="Manage metadata for normal routes and dynamic pages."
          action={
            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-600">
              SEO Configuration
            </span>
          }
        >
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
          >
            {/* BASIC DETAILS */}
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-bold text-gray-900">
                  Basic Page Information
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Define the route and primary search engine information.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {field(
                  "path",
                  "Page path",
                  "Example: /, /news, /story/post-slug",
                  "/"
                )}

                {field(
                  "pageKey",
                  "Page key",
                  "Unique identifier for this page."
                )}
              </div>

              <div className="mt-4">
                {field(
                  "title",
                  "Meta title",
                  "The main title displayed in search engine results.",
                  "Enter SEO title"
                )}
              </div>

              <div className="mt-4">
                {area(
                  "description",
                  "Meta description",
                  "Write a clear description for search engines."
                )}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {area(
                  "focusKeywords",
                  "Focus keywords",
                  "Comma-separated; typically 3–4 keywords."
                )}

                {area(
                  "metaKeywords",
                  "Meta keywords",
                  "Comma-separated; typically 20–25 keywords."
                )}
              </div>

              <div className="mt-4">
                {field(
                  "canonicalUrl",
                  "Canonical URL",
                  "The preferred URL of this page.",
                  "https://example.com/page"
                )}
              </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* OPEN GRAPH */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100">
                  <ImageIcon className="size-4 text-gray-800" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Open Graph Settings
                  </h3>
                  <p className="text-xs text-gray-500">
                    Control how your pages appear when shared.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {field(
                  "ogTitle",
                  "Open Graph title",
                  "Title displayed on social sharing cards."
                )}

                {field(
                  "ogDescription",
                  "Open Graph description",
                  "Description displayed with the social preview."
                )}

                {field(
                  "ogImage",
                  "Open Graph image URL",
                  "1200 × 630 px recommended."
                )}

                {field(
                  "twitterImage",
                  "Twitter image URL",
                  "Image used for Twitter/X sharing cards."
                )}
              </div>
            </div>

            {/* OG IMAGE PREVIEW */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Open Graph Image Preview
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {form.ogImage
                      ? "Custom SEO image"
                      : isDynamicPage
                        ? "Dynamic page image"
                        : "Default image used for normal pages"}
                  </p>
                </div>

                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
                  1200 × 630 px
                </span>
              </div>

              {previewImage ? (
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  <img
                    src={previewImage}
                    alt="Open Graph Preview"
                    className="aspect-[1200/630] w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="flex aspect-[1200/630] items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                  No OG image available
                </div>
              )}

              {!form.ogImage && !isDynamicPage && (
                <p className="mt-3 flex items-center gap-2 text-xs font-medium text-green-700">
                  <CheckCircle2 className="size-4" />
                  Default image: public/og-image.png
                </p>
              )}
            </div>

            <div className="border-t border-gray-100" />

            {/* TWITTER */}
            <div>
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Twitter / X Metadata
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                {field(
                  "twitterTitle",
                  "Twitter title",
                  "Title for Twitter/X sharing cards."
                )}

                {field(
                  "twitterDescription",
                  "Twitter description",
                  "Description for Twitter/X sharing cards."
                )}
              </div>
            </div>

            <div className="border-t border-gray-100" />

            {/* SCHEMA */}
            <div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100">
                  <Code2 className="size-4 text-gray-800" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Structured Data (JSON-LD)
                  </h3>

                  <p className="text-xs text-gray-500">
                    Add valid schema markup for search engines.
                  </p>
                </div>
              </div>

              {area(
                "schema",
                "JSON-LD schema",
                "Enter valid JSON. Invalid JSON changes are not applied."
              )}
            </div>

            {/* NOINDEX */}
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 transition hover:bg-gray-100">
              <input
                type="checkbox"
                checked={!!form.noindex}
                onChange={(e) =>
                  updateField("noindex", e.target.checked)
                }
                className="mt-0.5 size-4 accent-black"
              />

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Noindex this page
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Ask search engines not to index this page.
                </p>
              </div>
            </label>

            {/* FORM ACTIONS */}
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={save.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {save.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}

                {save.isPending ? "Saving..." : "Save SEO"}
              </button>

              <button
                type="button"
                onClick={clearForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-black hover:bg-gray-50"
              >
                <RotateCcw className="size-4" />
                New / Clear
              </button>
            </div>
          </form>
        </SectionCard>

        {/* SAVED PAGES */}
        <SectionCard
          icon={FileText}
          title="Saved Pages"
          description="Select an existing page to edit its SEO settings."
          action={
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-700">
              {pageList.length} Pages
            </span>
          }
        >
          <div className="mb-4">
            <button
              type="button"
              onClick={clearForm}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-black hover:bg-gray-50"
            >
              <Plus className="size-4" />
              Create New SEO Entry
            </button>
          </div>

          {pages.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
              <Loader2 className="size-4 animate-spin" />
              Loading pages...
            </div>
          ) : pages.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">
                Could not load saved pages.
              </p>

              <button
                type="button"
                onClick={() => pages.refetch()}
                className="mt-2 text-xs font-semibold text-red-800 underline"
              >
                Try again
              </button>
            </div>
          ) : pageList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center">
              <FileText className="mx-auto size-8 text-gray-400" />

              <p className="mt-3 text-sm font-semibold text-gray-800">
                No SEO pages yet
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Run the seed action to create normal pages.
              </p>
            </div>
          ) : (
            <div className="max-h-[680px] space-y-2 overflow-y-auto pr-1">
              {pageList.map((page) => {
                const isActive = form.path === page.path;

                return (
                  <div
                    key={page.path}
                    className={`group flex items-center gap-2 rounded-xl border p-3 transition ${
                      isActive
                        ? "border-black bg-gray-50"
                        : "border-gray-200 bg-white hover:border-gray-400 hover:bg-gray-50"
                    }`}
                  >
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => selectPage(page)}
                    >
                      <span className="block truncate text-sm font-semibold text-gray-900">
                        {page.path}
                      </span>

                      <span className="mt-1 block truncate text-xs text-gray-500">
                        {page.title || "No meta title"}
                      </span>

                      {isActive && (
                        <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-700">
                          <CheckCircle2 className="size-3" />
                          Currently Selected
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(page.path)}
                      disabled={remove.isPending}
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      aria-label={`Delete SEO entry ${page.path}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>

      {/* GOOGLE TAGS */}
      <SectionCard
        icon={Code2}
        title="Google Tags & Analytics"
        description="Manage Google Tag Manager, Search Console and Analytics HTML snippets."
      >
        {tags.isError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="size-4 shrink-0" />
            Could not load tracking tags.
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Head HTML Tags"
            help="Add Google verification, Google Tag Manager or other scripts that belong inside the website head."
          >
            <textarea
              className={`${textareaClass} font-mono text-xs`}
              rows={7}
              value={tagForm.head_html}
              onChange={(e) =>
                setTagForm({
                  ...tagForm,
                  head_html: e.target.value,
                })
              }
              placeholder="Google verification / GTM head snippet"
            />
          </Field>

          <Field
            label="Body HTML Tags"
            help="Add scripts or GTM noscript snippets that belong inside the website body."
          >
            <textarea
              className={`${textareaClass} font-mono text-xs`}
              rows={7}
              value={tagForm.body_html}
              onChange={(e) =>
                setTagForm({
                  ...tagForm,
                  body_html: e.target.value,
                })
              }
              placeholder="GTM noscript body snippet"
            />
          </Field>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Make sure you only add trusted tracking scripts.
          </p>

          <button
            type="button"
            onClick={() => saveTags.mutate()}
            disabled={saveTags.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveTags.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}

            {saveTags.isPending ? "Saving..." : "Save tracking tags"}
          </button>
        </div>
      </SectionCard>

      {/* FOOTER INFO */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-900">
            SEO Technical Resources
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Access your website's indexing and rendering resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-gray-800 underline underline-offset-4 hover:text-black"
          >
            Sitemap
            <ExternalLink className="size-3" />
          </a>

          <a
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-gray-800 underline underline-offset-4 hover:text-black"
          >
            Robots.txt
            <ExternalLink className="size-3" />
          </a>

          <a
            href="/seo/render?path=/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-gray-800 underline underline-offset-4 hover:text-black"
          >
            HTML Renderer
            <ExternalLink className="size-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function SeoManager() {
  return (
    <AdminOnly>
      <SeoInner />
    </AdminOnly>
  );
}