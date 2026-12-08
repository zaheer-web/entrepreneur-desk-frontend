
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  PenSquare,
  Plus,
  Trash2,
  FolderTree,
  FileText,
  X,
  Search,
  Tag,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  errorMessage,
} from "@/libs/api";

import { AdminOnly } from "@/components/admin/AdminLayout";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

const EMPTY = {
  name: "",
  slug: "",
  description: "",
  seo_title: "",
  meta_description: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-gray-400 focus:border-black focus:ring-2 focus:ring-black/5";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-700";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-3 text-xs font-semibold text-gray-700 transition hover:border-black hover:text-black";

// ========================================
// FORM FIELD
// ========================================

function FormField({ label, help, children, required }) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {help && (
        <p className="mt-2 text-xs leading-5 text-gray-500">
          {help}
        </p>
      )}
    </div>
  );
}

// ========================================
// CATEGORIES PAGE
// ========================================

function CategoriesInner() {
  const qc = useQueryClient();

  const cats = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiGet("/admin/categories"),
  });

  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState("");

  // ========================================
  // REFRESH DATA
  // ========================================

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  // ========================================
  // SAVE CATEGORY
  // ========================================

  const save = useMutation({
    mutationFn: (body) =>
      editing
        ? apiPut(`/admin/categories/${editing.id}`, body)
        : apiPost("/admin/categories", body),

    onSuccess: () => {
      refresh();

      toast.success(
        editing ? "Category updated" : "Category created"
      );

      setOpen(false);
      setEditing(null);
      setForm(EMPTY);
    },

    onError: (e) =>
      toast.error(errorMessage(e, "Could not save category")),
  });

  // ========================================
  // DELETE CATEGORY
  // ========================================

  const del = useMutation({
    mutationFn: (id) => apiDelete(`/admin/categories/${id}`),

    onSuccess: () => {
      refresh();
      toast.success("Category deleted");
    },

    onError: (e) =>
      toast.error(errorMessage(e, "Could not delete category")),
  });

  // ========================================
  // OPEN ADD / EDIT MODAL
  // ========================================

  const startEdit = (category) => {
    setEditing(category);

    setForm(
      category
        ? {
            name: category.name || "",
            slug: category.slug || "",
            description: category.description || "",
            seo_title: category.seo_title || "",
            meta_description: category.meta_description || "",
          }
        : { ...EMPTY }
    );

    setOpen(true);
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // ========================================
  // SEARCH
  // ========================================

  const filteredCategories = (cats.data ?? []).filter((category) => {
    const query = search.toLowerCase();

    return (
      category.name?.toLowerCase().includes(query) ||
      category.slug?.toLowerCase().includes(query) ||
      category.description?.toLowerCase().includes(query)
    );
  });

  // ========================================
  // PAGE
  // ========================================

  return (
    <div
      className="w-full min-w-0 bg-white text-black"
      data-testid="admin-categories-page"
    >

      {/* ================================== */}
      {/* PAGE HEADER */}
      {/* ================================== */}

      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">

        <div>
          <div className="mb-3 flex items-center gap-2">
            <FolderTree className="size-4 text-gray-500" />

            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
              Taxonomy Management
            </span>
          </div>

          <h1 className="font-heading text-3xl font-semibold tracking-tight text-black sm:text-4xl">
            Categories
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Organize your stories and manage the categories displayed
            across your website.
          </p>
        </div>

        <button
          onClick={() => startEdit(null)}
          className={`${primaryButton} w-full sm:w-auto`}
          data-testid="categories-add-btn"
        >
          <Plus className="size-4" />
          Create Category
        </button>

      </div>

      {/* ================================== */}
      {/* STATISTICS */}
      {/* ================================== */}

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
              Total Categories
            </span>

            <FolderTree className="size-5 text-gray-400" />
          </div>

          <p className="mt-4 font-heading text-3xl font-semibold text-black">
            {cats.data?.length ?? "—"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Categories available on your website
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
              Total Posts
            </span>

            <FileText className="size-5 text-gray-400" />
          </div>

          <p className="mt-4 font-heading text-3xl font-semibold text-black">
            {cats.data
              ? cats.data.reduce(
                  (total, category) =>
                    total + Number(category.post_count || 0),
                  0
                )
              : "—"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Posts assigned to categories
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
              Category Management
            </span>

            <Tag className="size-5 text-gray-400" />
          </div>

          <p className="mt-4 text-lg font-semibold text-black">
            Organized Content
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Manage category names, URLs and SEO information.
          </p>
        </div>

      </div>

      {/* ================================== */}
      {/* SEARCH BAR */}
      {/* ================================== */}

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-base font-semibold text-black">
            All Categories
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {filteredCategories.length} categories found
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className={`${inputClass} pl-10`}
          />
        </div>

      </div>

      {/* ================================== */}
      {/* LOADING */}
      {/* ================================== */}

      {cats.isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">

          <div className="mx-auto size-7 animate-spin rounded-full border-2 border-gray-200 border-t-black" />

          <p className="mt-4 text-sm text-gray-500">
            Loading categories...
          </p>

        </div>
      )}

      {/* ================================== */}
      {/* ERROR */}
      {/* ================================== */}

      {cats.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm font-semibold text-red-700">
            Failed to load categories.
          </p>

          <p className="mt-1 text-xs text-red-600">
            Please try again or refresh the page.
          </p>

          <button
            onClick={() => cats.refetch()}
            className="mt-4 rounded-lg bg-black px-4 py-2 text-xs font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* ================================== */}
      {/* CATEGORY GRID */}
      {/* ================================== */}

      {!cats.isLoading && !cats.isError && (

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          {filteredCategories.map((category) => (

            <div
              key={category.id}
              className="group flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5 transition duration-200 hover:border-gray-400 hover:shadow-lg hover:shadow-black/[0.03]"
              data-testid={`category-card-${category.slug}`}
            >

              {/* CARD TOP */}

              <div className="flex items-start justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 transition group-hover:bg-black">
                    <FolderTree className="size-5 text-gray-600 transition group-hover:text-white" />
                  </div>

                  <div className="min-w-0">

                    <h3 className="break-words text-base font-semibold text-black">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-gray-400">
                      Category
                    </p>

                  </div>

                </div>

                {/* ACTION BUTTONS */}

                <div className="flex shrink-0 items-center gap-1">

                  <button
                    onClick={() => startEdit(category)}
                    className="grid size-9 place-items-center rounded-lg border border-transparent text-gray-500 transition hover:border-gray-200 hover:bg-gray-100 hover:text-black"
                    aria-label="Edit category"
                    data-testid={`category-edit-${category.slug}`}
                  >
                    <PenSquare className="size-4" />
                  </button>

                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          `Are you sure you want to delete "${category.name}"?`
                        )
                      ) {
                        del.mutate(category.id);
                      }
                    }}
                    disabled={del.isPending}
                    className="grid size-9 place-items-center rounded-lg border border-transparent text-gray-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    aria-label="Delete category"
                    data-testid={`category-delete-${category.slug}`}
                  >
                    <Trash2 className="size-4" />
                  </button>

                </div>

              </div>

              {/* DESCRIPTION */}

              <div className="mt-5 min-h-[48px]">

                <p className="line-clamp-2 break-words text-sm leading-6 text-gray-500">
                  {category.description || "No description added yet."}
                </p>

              </div>

              {/* CARD FOOTER */}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">

                <span className="max-w-[65%] truncate rounded-md bg-gray-100 px-2.5 py-1.5 font-mono text-[10px] text-gray-600">
                  /{category.slug}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-black">
                  <FileText className="size-3.5 text-gray-400" />

                  {category.post_count ?? 0} Posts
                </span>

              </div>

            </div>

          ))}

          {/* EMPTY STATE */}

          {filteredCategories.length === 0 && (

            <div className="col-span-full rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-16 text-center">

              <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-white">
                <FolderTree className="size-6 text-gray-400" />
              </div>

              <h3 className="mt-4 text-base font-semibold text-black">
                {search ? "No matching categories" : "No categories yet"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                {search
                  ? "Try searching with a different category name or slug."
                  : "Create your first category to start organizing your articles."}
              </p>

              {!search && (
                <button
                  onClick={() => startEdit(null)}
                  className={`${primaryButton} mt-5`}
                >
                  <Plus className="size-4" />
                  Create Category
                </button>
              )}

            </div>

          )}

        </div>

      )}

      {/* ================================== */}
      {/* FOOTER NOTE */}
      {/* ================================== */}

      <div className="mt-7 flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">

        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white">
          <FileText className="size-4 text-gray-500" />
        </div>

        <div>
          <p className="text-xs font-semibold text-black">
            Category management information
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            A category that still has posts cannot be deleted. Move those
            posts to another category before deleting it.
          </p>
        </div>

      </div>

      {/* ================================== */}
      {/* ADD / EDIT DIALOG */}
      {/* ================================== */}

      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);

          if (!value) {
            setEditing(null);
          }
        }}
      >

        <DialogContent
          className="flex max-h-[90dvh] w-[calc(100%-24px)] max-w-xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-0 text-black shadow-2xl sm:w-full"
          data-testid="category-dialog"
        >

          {/* DIALOG HEADER */}

          <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-5 sm:px-7">

            <div>
              <div className="mb-2 flex items-center gap-2">
                <FolderTree className="size-4 text-gray-500" />

                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500">
                  Category Settings
                </span>
              </div>

              <DialogTitle className="font-heading text-2xl font-semibold text-black">
                {editing ? "Edit Category" : "Create Category"}
              </DialogTitle>

              <p className="mt-1 text-xs text-gray-500">
                Add category details and search engine information.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-black"
              aria-label="Close dialog"
            >
              <X className="size-4" />
            </button>

          </div>

          {/* FORM */}

          <form
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(form);
            }}
          >

            {/* SCROLLABLE CONTENT */}

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">

              <FormField
                label="Category Name"
                required
                help="The name readers will see on filters and article labels."
              >
                <input
                  id="cat-name"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  className={inputClass}
                  placeholder="e.g. Women Founders"
                  data-testid="category-name-input"
                />
              </FormField>

              <FormField
                label="URL Slug"
                help="URL-friendly version of the name. Leave empty to generate it from the name."
              >
                <input
                  id="cat-slug"
                  value={form.slug}
                  onChange={(e) =>
                    updateField("slug", e.target.value)
                  }
                  className={inputClass}
                  placeholder="women-founders"
                  data-testid="category-slug-input"
                />
              </FormField>

              <FormField
                label="Description"
                help="One or two sentences explaining this category."
              >
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  className={`${inputClass} resize-y`}
                  placeholder="Write a short category description..."
                  data-testid="category-description-input"
                />
              </FormField>

              {/* SEO SECTION */}

              <div className="border-t border-gray-200 pt-5">

                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-black">
                    SEO Settings
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Optimize how this category appears in search results.
                  </p>
                </div>

                <div className="space-y-5">

                  <FormField
                    label="SEO Title"
                    help="Search-result title for this category listing. Optional."
                  >
                    <input
                      id="cat-seo"
                      value={form.seo_title}
                      onChange={(e) =>
                        updateField("seo_title", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Enter SEO title..."
                      data-testid="category-seo-title-input"
                    />
                  </FormField>

                  <FormField
                    label="Meta Description"
                    help="Search-result description. Ideally between 120–160 characters."
                  >
                    <textarea
                      id="cat-meta"
                      rows={3}
                      value={form.meta_description}
                      onChange={(e) =>
                        updateField("meta_description", e.target.value)
                      }
                      className={`${inputClass} resize-y`}
                      placeholder="Write a meta description..."
                      data-testid="category-meta-input"
                    />

                    <div className="mt-2 flex justify-end">
                      <span className="text-[10px] text-gray-400">
                        {form.meta_description.length} characters
                      </span>
                    </div>
                  </FormField>

                </div>

              </div>

            </div>

            {/* FIXED FOOTER */}

            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">

              <button
                type="button"
                className={secondaryButton}
                onClick={() => setOpen(false)}
                data-testid="category-cancel-btn"
              >
                Cancel
              </button>

              <button
                type="submit"
                className={primaryButton}
                disabled={save.isPending}
                data-testid="category-save-btn"
              >
                {save.isPending
                  ? "Saving..."
                  : editing
                    ? "Update Category"
                    : "Save Category"}
              </button>

            </div>

          </form>

        </DialogContent>

      </Dialog>

    </div>
  );
}

// ========================================
// PAGE EXPORT
// ========================================

export default function Categories() {
  return (
    <AdminOnly>
      <CategoriesInner />
    </AdminOnly>
  );
}
