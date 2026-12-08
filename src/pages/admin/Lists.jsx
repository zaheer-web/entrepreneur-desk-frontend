import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  FileText,
  PenSquare,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  errorMessage,
} from "@/libs/api";

import { ImageInput } from "@/components/admin/MediaPicker";
import { AdminOnly } from "@/components/admin/AdminLayout";
import { cn } from "@/libs/utils";

// --------------------------------------------------
// COMMON STYLES
// --------------------------------------------------

const inputStyle =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-black placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10";

const textareaStyle =
  "w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-black placeholder:text-gray-400 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50";

const labelStyle =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-gray-800";

const helperStyle = "mt-2 text-xs leading-relaxed text-gray-500";

// --------------------------------------------------
// COMMON COMPONENTS
// --------------------------------------------------

function SectionHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-black">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      {action}
    </div>
  );
}

function FormField({
  label,
  required,
  help,
  counter,
  className,
  children,
}) {
  return (
    <div className={className || ""}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className={labelStyle}>
          {label}
          {required && <span className="ml-1 text-red-600">*</span>}
        </label>

        {counter && (
          <span className="text-xs text-gray-400">
            {counter.value} characters
          </span>
        )}
      </div>

      {children}

      {help && <p className={helperStyle}>{help}</p>}
    </div>
  );
}

function WhitePanel({ title, description, children, className }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6",
        className
      )}
    >
      {(title || description) && (
        <div className="mb-6 border-b border-gray-100 pb-4">
          {title && (
            <h2 className="font-heading text-xl font-semibold text-black">
              {title}
            </h2>
          )}

          {description && (
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          )}
        </div>
      )}

      {children}
    </section>
  );
}

function StatusPill({ status }) {
  const published = status === "published";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
        published
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      )}
    >
      {status || "Draft"}
    </span>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
      <div className="mx-auto size-8 animate-spin rounded-full border-2 border-gray-200 border-t-black" />
      <p className="mt-4 text-sm text-gray-500">Loading lists...</p>
    </div>
  );
}

// --------------------------------------------------
// LISTS INDEX PAGE
// --------------------------------------------------

function ListsIndexInner() {
  const qc = useQueryClient();

  const lists = useQuery({
    queryKey: ["admin-lists"],
    queryFn: () => apiGet("/admin/lists"),
  });

  const del = useMutation({
    mutationFn: (id) => apiDelete(`/admin/lists/${id}`),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-lists"] });
      qc.invalidateQueries({ queryKey: ["lists"] });
      toast.success("List deleted successfully");
    },

    onError: (e) => {
      toast.error(errorMessage(e, "Could not delete list"));
    },
  });

  return (
    <div className="space-y-7" data-testid="admin-lists-page">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.25em] text-gray-500">
            Rankings & Collections
          </p>

          <h1 className="font-heading text-3xl font-semibold text-black sm:text-4xl">
            Manage Lists
          </h1>

          <p className="mt-2 max-w-xl text-sm text-gray-500">
            Create, organize and manage your editorial rankings and featured
            collections.
          </p>
        </div>

        <Link
          to="/admin/lists/new"
          className={primaryButton}
          data-testid="lists-add-btn"
        >
          <Plus className="size-4" />
          Create New List
        </Link>
      </div>

      {/* DESCRIPTION */}

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
        <h3 className="text-sm font-semibold text-black">
          Create editorial rankings
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Create ranked lists like “30 Under 30”, “40 Under 40” or
          “Top 10 Manufacturing Entrepreneurs”. Each entry can link to a
          published post.
        </p>
      </div>

      {/* LIST ITEMS */}

      {lists.isLoading ? (
        <LoadingState />
      ) : lists.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Could not load lists. Please refresh and try again.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-5 py-4">
            <h2 className="text-sm font-bold text-black">All Lists</h2>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-600">
              {lists.data?.length ?? 0} Total
            </span>
          </div>

          {(lists.data ?? []).map((list) => (
            <div
              key={list.id}
              className="flex flex-col gap-4 border-b border-gray-100 p-5 transition last:border-b-0 hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
              data-testid={`lists-row-${list.slug}`}
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-gray-100 text-black">
                  <FileText className="size-5" />
                </div>

                <div className="min-w-0">
                  <Link
                    to={`/admin/lists/${list.id}`}
                    className="block truncate font-heading text-lg font-semibold text-black transition hover:underline"
                  >
                    {list.title}
                  </Link>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span>{list.year}</span>
                    <span>•</span>
                    <span>{list.count} Entries</span>
                    <span>•</span>
                    <span>/lists?list={list.slug}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <StatusPill status={list.status} />

                {list.status === "published" && (
                  <a
                    href={`/lists?list=${list.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-9 place-items-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 hover:text-black"
                    aria-label="View list"
                    data-testid={`lists-view-${list.slug}`}
                  >
                    <ExternalLink className="size-4" />
                  </a>
                )}

                <Link
                  to={`/admin/lists/${list.id}`}
                  className="grid size-9 place-items-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 hover:text-black"
                  aria-label="Edit list"
                  data-testid={`lists-edit-${list.slug}`}
                >
                  <PenSquare className="size-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete “${list.title}”?`)) {
                      del.mutate(list.id);
                    }
                  }}
                  disabled={del.isPending}
                  className="grid size-9 place-items-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete list"
                  data-testid={`lists-delete-${list.slug}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}

          {lists.data?.length === 0 && (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-gray-100">
                <FileText className="size-6 text-gray-500" />
              </div>

              <h3 className="mt-4 font-semibold text-black">
                No lists created yet
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Start by creating your first editorial list.
              </p>

              <Link
                to="/admin/lists/new"
                className={`${primaryButton} mt-5`}
              >
                <Plus className="size-4" />
                Create First List
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// LIST FORM DEFAULTS
// --------------------------------------------------

const EMPTY_LIST = {
  title: "",
  slug: "",
  year: new Date().getFullYear(),
  description: "",
  status: "draft",
  cover_image: "",
  seo_title: "",
  meta_description: "",
  entries: [],
};

const EMPTY_ENTRY = {
  rank: 0,
  name: "",
  age: null,
  company: "",
  industry: "",
  country: "",
  image: "",
  highlight: "",
  metric: "",
  post_slug: "",
};

// --------------------------------------------------
// ENTRY EDITOR
// --------------------------------------------------

function EntryEditor({
  entry,
  index,
  total,
  posts,
  onChange,
  onMove,
  onRemove,
  open,
  onToggle,
}) {
  const set = (key, value) => {
    onChange({ ...entry, [key]: value });
  };

  return (
    <div
      className="overflow-hidden rounded-xl border border-gray-200 bg-white"
      data-testid={`list-entry-editor-${index}`}
    >
      {/* ENTRY HEADER */}

      <div className="flex flex-wrap items-center gap-3 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 font-heading text-sm font-bold text-black">
          {String(index + 1).padStart(2, "0")}
        </span>

        {entry.image ? (
          <img
            src={entry.image}
            alt=""
            className="size-10 shrink-0 rounded-lg border border-gray-200 object-cover"
          />
        ) : (
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-400">
            <FileText className="size-4" />
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
          data-testid={`list-entry-toggle-${index}`}
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-black">
              {entry.name || "New entry"}
            </p>

            <p className="truncate text-xs text-gray-500">
              {entry.company || "Add company details"}
            </p>
          </div>

          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-gray-500 transition-transform",
              open && "rotate-180"
            )}
          />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className="grid size-8 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-black disabled:opacity-30"
            aria-label="Move up"
            data-testid={`list-entry-up-${index}`}
          >
            <ArrowUp className="size-4" />
          </button>

          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className="grid size-8 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-black disabled:opacity-30"
            aria-label="Move down"
            data-testid={`list-entry-down-${index}`}
          >
            <ArrowDown className="size-4" />
          </button>

          <button
            type="button"
            onClick={onRemove}
            className="grid size-8 place-items-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600"
            aria-label="Remove entry"
            data-testid={`list-entry-remove-${index}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {/* ENTRY FORM */}

      {open && (
        <div className="grid gap-5 border-t border-gray-200 bg-gray-50/70 p-5 md:grid-cols-2">
          <FormField
            label="Full Name"
            required
            help="Full name of the entrepreneur as it should appear on the list."
          >
            <input
              value={entry.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputStyle}
              placeholder="Enter full name"
              data-testid={`list-entry-name-${index}`}
            />
          </FormField>

          <FormField
            label="Age"
            help="Leave empty for lists that are not age-based."
          >
            <input
              type="number"
              min="0"
              max="120"
              value={entry.age ?? ""}
              onChange={(e) =>
                set(
                  "age",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              className={inputStyle}
              placeholder="Enter age"
              data-testid={`list-entry-age-${index}`}
            />
          </FormField>

          <FormField
            label="Company"
            help="The company they founded or lead."
          >
            <input
              value={entry.company}
              onChange={(e) => set("company", e.target.value)}
              className={inputStyle}
              placeholder="Company name"
              data-testid={`list-entry-company-${index}`}
            />
          </FormField>

          <FormField
            label="Industry"
            help="Example: Climate, FinTech, Manufacturing."
          >
            <input
              value={entry.industry}
              onChange={(e) => set("industry", e.target.value)}
              className={inputStyle}
              placeholder="Enter industry"
              data-testid={`list-entry-industry-${index}`}
            />
          </FormField>

          <FormField
            label="Country"
            help="Where they are based."
          >
            <input
              value={entry.country}
              onChange={(e) => set("country", e.target.value)}
              className={inputStyle}
              placeholder="Enter country"
              data-testid={`list-entry-country-${index}`}
            />
          </FormField>

          <FormField
            label="Headline Metric"
            help="Example: $420M ARR or 2 GWh deployed."
          >
            <input
              value={entry.metric}
              onChange={(e) => set("metric", e.target.value)}
              className={inputStyle}
              placeholder="Enter standout metric"
              data-testid={`list-entry-metric-${index}`}
            />
          </FormField>

          <FormField
            label="Why They Made the List"
            className="md:col-span-2"
            help="One sentence explaining what makes them remarkable."
          >
            <textarea
              rows={3}
              value={entry.highlight}
              onChange={(e) => set("highlight", e.target.value)}
              className={textareaStyle}
              placeholder="Write a short highlight..."
              data-testid={`list-entry-highlight-${index}`}
            />
          </FormField>

          <FormField
            label="Portrait Image"
            help="Upload or select a square or portrait photo."
            className="md:col-span-2"
          >
            <ImageInput
              value={entry.image}
              onChange={(value) => set("image", value)}
              testId={`list-entry-image-${index}`}
            />
          </FormField>

          <FormField
            label="Linked Published Post"
            help="Optionally connect a published story or interview."
            className="md:col-span-2"
          >
            <select
              value={entry.post_slug}
              onChange={(e) => set("post_slug", e.target.value)}
              className={inputStyle}
              data-testid={`list-entry-post-${index}`}
            >
              <option value="">— No linked post —</option>

              {posts.map((post) => (
                <option key={post.id} value={post.slug}>
                  {post.title}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// LIST EDITOR PAGE
// --------------------------------------------------

function ListEditorInner() {
  const { id } = useParams();
  const isNew = !id || id === "new";

  const navigate = useNavigate();
  const qc = useQueryClient();

  const existing = useQuery({
    queryKey: ["admin-list", id],
    queryFn: () => apiGet(`/admin/lists/${id}`),
    enabled: !isNew,
    retry: false,
  });

  const posts = useQuery({
    queryKey: ["admin-posts", "", "published", ""],
    queryFn: () => apiGet("/admin/posts?status=published"),
  });

  const [form, setForm] = useState(EMPTY_LIST);
  const [openIdx, setOpenIdx] = useState(null);
  const [fromPost, setFromPost] = useState("");

  useEffect(() => {
    if (existing.data) {
      const { id: _id, updated_at: _updatedAt, ...rest } = existing.data;

      setForm({
        ...EMPTY_LIST,
        ...rest,
        entries: rest.entries ?? [],
      });
    }
  }, [existing.data]);

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const setEntries = (callback) => {
    setForm((current) => ({
      ...current,
      entries: callback(current.entries ?? []),
    }));
  };

  const save = useMutation({
    mutationFn: (body) =>
      isNew
        ? apiPost("/admin/lists", body)
        : apiPut(`/admin/lists/${id}`, body),

    onSuccess: (list) => {
      qc.invalidateQueries({ queryKey: ["admin-lists"] });
      qc.invalidateQueries({ queryKey: ["lists"] });
      qc.invalidateQueries({ queryKey: ["list"] });

      qc.setQueryData(["admin-list", list.id], list);

      toast.success(
        list.status === "published"
          ? "List published successfully"
          : "List saved as draft"
      );

      if (isNew) {
        navigate(`/admin/lists/${list.id}`, { replace: true });
      }
    },

    onError: (error) => {
      toast.error(errorMessage(error, "Could not save list"));
    },
  });

  const submit = (status) => {
    if (form.title.trim().length < 2) {
      toast.error("Please enter a list title.");
      return;
    }

    const badIndex = form.entries.findIndex(
      (entry) => !entry.name?.trim()
    );

    if (badIndex >= 0) {
      setOpenIdx(badIndex);
      toast.error(`Entry ${badIndex + 1} needs a name.`);
      return;
    }

    save.mutate({
      ...form,
      status,
    });
  };

  const addFromPost = () => {
    const post = (posts.data ?? []).find(
      (item) => item.slug === fromPost
    );

    if (!post) return;

    setEntries((entries) => [
      ...entries,
      {
        ...EMPTY_ENTRY,
        name: post.person || post.title,
        company: post.company || "",
        image: post.image || "",
        highlight: post.dek || "",
        industry: post.category || "",
        post_slug: post.slug,
      },
    ]);

    setOpenIdx(form.entries.length);
    setFromPost("");
  };

  const moveEntry = (index, direction) => {
    setEntries((entries) => {
      const updated = [...entries];
      const target = index + direction;

      if (target < 0 || target >= updated.length) {
        return entries;
      }

      [updated[index], updated[target]] = [
        updated[target],
        updated[index],
      ];

      return updated;
    });

    setOpenIdx(null);
  };

  const removeEntry = (index) => {
    setEntries((entries) =>
      entries.filter((_, currentIndex) => currentIndex !== index)
    );

    setOpenIdx(null);
  };

  if (!isNew && existing.isLoading) {
    return <LoadingState />;
  }

  if (!isNew && existing.isError) {
    return (
      <div
        className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
        data-testid="list-editor-not-found"
      >
        List not found. Please go back and try again.
      </div>
    );
  }

  const publishedPosts = posts.data ?? [];

  return (
    <div className="space-y-7" data-testid="list-editor">
      {/* BACK BUTTON */}

      <Link
        to="/admin/lists"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-black"
        data-testid="list-editor-back-link"
      >
        <ArrowLeft className="size-4" />
        Back to All Lists
      </Link>

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 lg:flex-row lg:items-center">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.25em] text-gray-500">
            {isNew ? "Create New Ranking" : "Edit Your Ranking"}
          </p>

          <h1 className="font-heading text-3xl font-semibold text-black sm:text-4xl">
            {form.title || "Untitled List"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organize entries, update list information and manage SEO.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => submit("draft")}
            disabled={save.isPending}
            data-testid="list-save-draft-btn"
          >
            <Save className="size-4" />
            Save Draft
          </button>

          <button
            type="button"
            className={primaryButton}
            onClick={() => submit("published")}
            disabled={save.isPending}
            data-testid="list-publish-btn"
          >
            {save.isPending ? (
              "Saving..."
            ) : (
              <>
                <Plus className="size-4" />
                Publish List
              </>
            )}
          </button>
        </div>
      </div>

      {/* MAIN EDITOR GRID */}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* LEFT COLUMN */}

        <div className="min-w-0 space-y-6">
          <WhitePanel
            title={`List Entries (${form.entries.length})`}
            description="The first entry will be ranked #01. Use the arrows to change the order."
          >
            {/* ENTRIES */}

            {form.entries.length > 0 ? (
              <div className="space-y-3">
                {form.entries.map((entry, index) => (
                  <EntryEditor
                    key={`${index}-${entry.post_slug || entry.name}`}
                    entry={entry}
                    index={index}
                    total={form.entries.length}
                    posts={publishedPosts}
                    open={openIdx === index}
                    onToggle={() =>
                      setOpenIdx(openIdx === index ? null : index)
                    }
                    onChange={(updatedEntry) =>
                      setEntries((entries) =>
                        entries.map((item, currentIndex) =>
                          currentIndex === index ? updatedEntry : item
                        )
                      )
                    }
                    onMove={(direction) =>
                      moveEntry(index, direction)
                    }
                    onRemove={() => removeEntry(index)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-full bg-white">
                  <UsersIcon />
                </div>

                <h3 className="mt-4 font-semibold text-black">
                  No entries added
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Add your first entrepreneur to this ranking.
                </p>
              </div>
            )}

            {/* ADD ENTRY */}

            <div className="mt-6 border-t border-gray-200 pt-5">
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  className={secondaryButton}
                  onClick={() => {
                    setEntries((entries) => [
                      ...entries,
                      { ...EMPTY_ENTRY },
                    ]);

                    setOpenIdx(form.entries.length);
                  }}
                  data-testid="list-add-entry-btn"
                >
                  <Plus className="size-4" />
                  Add New Entry
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-xs font-medium text-gray-400">
                    OR ADD FROM PUBLISHED POSTS
                  </span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <select
                    value={fromPost}
                    onChange={(e) => setFromPost(e.target.value)}
                    className={`${inputStyle} min-w-0 flex-1`}
                    data-testid="list-add-from-post-select"
                  >
                    <option value="">
                      Select a published post...
                    </option>

                    {publishedPosts.map((post) => (
                      <option key={post.id} value={post.slug}>
                        {post.title}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className={secondaryButton}
                    disabled={!fromPost}
                    onClick={addFromPost}
                    data-testid="list-add-from-post-btn"
                  >
                    <FileText className="size-4" />
                    Add Post
                  </button>
                </div>
              </div>
            </div>
          </WhitePanel>
        </div>

        {/* RIGHT COLUMN */}

        <div className="min-w-0 space-y-6">
          {/* LIST DETAILS */}

          <WhitePanel
            title="List Details"
            description="Basic information about your ranking."
          >
            <div className="space-y-5">
              <FormField
                label="List Title"
                required
                help="Example: 40 Under 40 or Top 10 Manufacturing Entrepreneurs."
              >
                <input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  className={inputStyle}
                  placeholder="Enter list title"
                  data-testid="list-title-input"
                />
              </FormField>

              <FormField
                label="URL Slug"
                help="The web address of your list. Leave empty to generate it from the title."
              >
                <input
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  className={inputStyle}
                  placeholder="40-under-40"
                  data-testid="list-slug-input"
                />
              </FormField>

              <FormField
                label="Edition Year"
                help="The year displayed with the list."
              >
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) =>
                    set(
                      "year",
                      Number(e.target.value) || new Date().getFullYear()
                    )
                  }
                  className={inputStyle}
                  data-testid="list-year-input"
                />
              </FormField>

              <FormField
                label="Description"
                help="One or two sentences introducing the list and its selection criteria."
              >
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  className={textareaStyle}
                  placeholder="Write a short introduction..."
                  data-testid="list-description-input"
                />
              </FormField>

              <FormField
                label="Cover Image"
                help="Optional banner image used when the list is shared on social media."
              >
                <ImageInput
                  value={form.cover_image}
                  onChange={(value) => set("cover_image", value)}
                  testId="list-cover"
                />
              </FormField>
            </div>
          </WhitePanel>

          {/* SEO SETTINGS */}

          <WhitePanel
            title="SEO Settings"
            description="Optimize your list for search engines."
          >
            <div className="space-y-5">
              <FormField
                label="SEO Title"
                help="Recommended length: 30–60 characters. Leave empty to use the list title."
                counter={{
                  value: form.seo_title.length,
                  ideal: [30, 60],
                }}
              >
                <input
                  value={form.seo_title}
                  onChange={(e) => set("seo_title", e.target.value)}
                  className={inputStyle}
                  placeholder="Enter SEO title"
                  data-testid="list-seo-title-input"
                />
              </FormField>

              <FormField
                label="Meta Description"
                help="Recommended length: 120–160 characters."
                counter={{
                  value: form.meta_description.length,
                  ideal: [120, 160],
                }}
              >
                <textarea
                  rows={4}
                  value={form.meta_description}
                  onChange={(e) =>
                    set("meta_description", e.target.value)
                  }
                  className={textareaStyle}
                  placeholder="Write your meta description..."
                  data-testid="list-meta-input"
                />
              </FormField>
            </div>
          </WhitePanel>

          {/* PUBLISH STATUS */}

          <WhitePanel title="Publishing Status">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-black">
                  Current Status
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {form.status === "published"
                    ? "This list is publicly visible."
                    : "This list is saved as a draft."}
                </p>
              </div>

              <StatusPill status={form.status} />
            </div>

            <div className="mt-5 border-t border-gray-100 pt-5">
              <button
                type="button"
                className={`${primaryButton} w-full`}
                onClick={() => submit("published")}
                disabled={save.isPending}
              >
                {save.isPending ? "Saving..." : "Publish List"}
              </button>
            </div>
          </WhitePanel>
        </div>
      </div>
    </div>
  );
}

// Small empty-state icon wrapper
function UsersIcon() {
  return <FileText className="size-6 text-gray-500" />;
}

// --------------------------------------------------
// EXPORTS
// --------------------------------------------------

export function ListsIndex() {
  return (
    <AdminOnly>
      <ListsIndexInner />
    </AdminOnly>
  );
}

export function ListEditor() {
  return (
    <AdminOnly>
      <ListEditorInner />
    </AdminOnly>
  );
}