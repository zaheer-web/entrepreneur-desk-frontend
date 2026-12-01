
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PenSquare, Plus, Trash2 } from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  errorMessage,
} from "@/libs/api";

import {
  Field,
  PageHeader,
  ghostBtn,
  goldBtn,
  inputCls,
  textareaCls,
} from "@/components/admin/Field";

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

function CategoriesInner() {
  const qc = useQueryClient();

  const cats = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiGet("/admin/categories"),
  });

  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["categories"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };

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
    },

    onError: (e) =>
      toast.error(errorMessage(e, "Could not save")),
  });

  const del = useMutation({
    mutationFn: (id) => apiDelete(`/admin/categories/${id}`),

    onSuccess: () => {
      refresh();
      toast.success("Category deleted");
    },

    onError: (e) =>
      toast.error(errorMessage(e, "Could not delete")),
  });

  const startEdit = (c) => {
    setEditing(c);

    setForm(
      c
        ? {
            name: c.name,
            slug: c.slug,
            description: c.description,
            seo_title: c.seo_title,
            meta_description: c.meta_description,
          }
        : { ...EMPTY }
    );

    setOpen(true);
  };

  const set = (k, v) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div
      data-testid="admin-categories-page"
      className="
        relative
        flex min-h-0 w-full flex-col
        overflow-x-hidden
        pb-8
      "
    >
      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          eyebrow="Taxonomy"
          title="Manage Categories"
        />

        <button
          className={`${goldBtn} w-full justify-center sm:w-auto`}
          onClick={() => startEdit(null)}
          data-testid="categories-add-btn"
        >
          <Plus className="size-4" />
          New category
        </button>
      </div>

      {/* LOADING */}
      {cats.isLoading && (
        <div className="py-12 text-center text-sm text-zinc-400">
          Loading categories...
        </div>
      )}

      {/* ERROR */}
      {cats.isError && (
        <div className="rounded-sm border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-400">
          Failed to load categories. Please try again.
        </div>
      )}

      {/* CATEGORY GRID */}
      {!cats.isLoading && !cats.isError && (
        <div
          className="
            grid w-full
            grid-cols-1
            gap-4
            sm:grid-cols-2
            xl:grid-cols-3
          "
        >
          {(cats.data ?? []).map((c) => (
            <div
              key={c.id}
              className="
                flex min-w-0
                items-start justify-between
                gap-3
                rounded-sm
                border border-hairline
                bg-card
                p-4 sm:p-5
                transition-colors
                hover:border-gold/30
              "
              data-testid={`category-card-${c.slug}`}
            >
              {/* CATEGORY DETAILS */}
              <div className="min-w-0 flex-1">
                <p className="break-words font-heading text-lg text-white">
                  {c.name}
                </p>

                <p className="mt-2 break-all font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  /{c.slug} · {c.post_count} posts
                </p>

                {c.description && (
                  <p className="mt-3 line-clamp-3 break-words text-sm leading-relaxed text-zinc-400">
                    {c.description}
                  </p>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => startEdit(c)}
                  className="
                    grid size-9 place-items-center
                    rounded-sm
                    text-zinc-400
                    transition
                    hover:bg-gold/10
                    hover:text-gold
                  "
                  aria-label="Edit"
                  data-testid={`category-edit-${c.slug}`}
                >
                  <PenSquare className="size-4" />
                </button>

                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${c.name}"?`)) {
                      del.mutate(c.id);
                    }
                  }}
                  disabled={del.isPending}
                  className="
                    grid size-9 place-items-center
                    rounded-sm
                    text-zinc-400
                    transition
                    hover:bg-red-500/10
                    hover:text-red-400
                  "
                  aria-label="Delete"
                  data-testid={`category-delete-${c.slug}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}

          {cats.data?.length === 0 && (
            <div className="col-span-full rounded-sm border border-hairline p-10 text-center">
              <p className="text-sm text-zinc-400">
                No categories found.
              </p>
            </div>
          )}
        </div>
      )}

      {/* FOOTER NOTE */}
      <p className="mt-6 text-xs leading-relaxed text-zinc-500">
        A category that still has posts can't be deleted.
        Move those posts to another category first.
      </p>

      {/* ADD / EDIT DIALOG */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="
            flex
            max-h-[90dvh]
            w-[calc(100%-24px)]
            max-w-lg
            flex-col
            overflow-hidden
            rounded-sm
            border-hairline
            bg-popover
            p-0
            sm:w-full
          "
          data-testid="category-dialog"
        >
          {/* DIALOG HEADER */}
          <div className="shrink-0 border-b border-hairline px-5 py-4 sm:px-6">
            <DialogTitle className="font-heading text-xl text-white">
              {editing ? "Edit category" : "New category"}
            </DialogTitle>

            <p className="mt-1 text-xs text-zinc-500">
              Add category details and SEO information.
            </p>
          </div>

          {/* SCROLLABLE FORM */}
          <form
            className="
              flex min-h-0 flex-1
              flex-col overflow-hidden
            "
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate(form);
            }}
          >
            <div
              className="
                min-h-0 flex-1
                space-y-5
                overflow-y-auto
                overscroll-contain
                px-5 py-5
                sm:px-6
              "
            >
              <Field
                label="Name"
                required
                htmlFor="cat-name"
                help="The category name readers see on filters and article labels."
              >
                <input
                  id="cat-name"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={inputCls}
                  data-testid="category-name-input"
                />
              </Field>

              <Field
                label="Slug"
                htmlFor="cat-slug"
                help="URL-friendly version of the name. Leave empty to generate it from the name."
              >
                <input
                  id="cat-slug"
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  className={inputCls}
                  placeholder="women-founders"
                  data-testid="category-slug-input"
                />
              </Field>

              <Field
                label="Description"
                htmlFor="cat-desc"
                help="One or two sentences explaining this category."
              >
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  className={textareaCls}
                  data-testid="category-description-input"
                />
              </Field>

              <Field
                label="SEO title"
                htmlFor="cat-seo"
                help="Search-result title for this category listing. Optional."
              >
                <input
                  id="cat-seo"
                  value={form.seo_title}
                  onChange={(e) => set("seo_title", e.target.value)}
                  className={inputCls}
                  data-testid="category-seo-title-input"
                />
              </Field>

              <Field
                label="Meta description"
                htmlFor="cat-meta"
                help="Search-result description (120–160 characters). Optional."
              >
                <textarea
                  id="cat-meta"
                  rows={3}
                  value={form.meta_description}
                  onChange={(e) =>
                    set("meta_description", e.target.value)
                  }
                  className={textareaCls}
                  data-testid="category-meta-input"
                />
              </Field>
            </div>

            {/* FIXED ACTION BUTTONS */}
            <div
              className="
                flex shrink-0
                justify-end gap-2
                border-t border-hairline
                bg-popover
                px-5 py-4
                sm:px-6
              "
            >
              <button
                type="button"
                className={ghostBtn}
                onClick={() => setOpen(false)}
                data-testid="category-cancel-btn"
              >
                Cancel
              </button>

              <button
                type="submit"
                className={goldBtn}
                disabled={save.isPending}
                data-testid="category-save-btn"
              >
                {save.isPending
                  ? "Saving..."
                  : "Save category"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Categories() {
  return (
    <AdminOnly>
      <CategoriesInner />
    </AdminOnly>
  );
}
