
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  ExternalLink,
  PenSquare,
  Plus,
  Search,
  Trash2,
  FileText,
  Image,
  ListOrdered,
  FolderTree,
  Users,
  Mail,
  Clock,
  TrendingUp,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  errorMessage,
} from "@/libs/api";

import { useAdmin } from "@/components/admin/AdminLayout";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

import { cn } from "@/libs/utils";

// ========================================
// REUSABLE BUTTON STYLES
// ========================================

const blackBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:bg-gray-800";

const outlineBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-black hover:text-black";

const dangerBtn =
  "inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700";

const inputStyle =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-gray-400 focus:border-black focus:ring-1 focus:ring-black";

// ========================================
// PAGE HEADER
// ========================================

function DashboardHeader({ eyebrow, title, actions }) {
  return (
    <div className="mb-9 flex flex-col justify-between gap-5 border-b border-gray-200 pb-7 sm:flex-row sm:items-end">
      <div>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">
          {eyebrow}
        </p>

        <h1 className="font-heading text-3xl font-semibold tracking-tight text-black sm:text-4xl">
          {title}
        </h1>
      </div>

      {actions && (
        <div className="shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

// ========================================
// DASHBOARD
// ========================================

export function Dashboard() {
  const { me, isAdmin } = useAdmin();

  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiGet("/admin/stats"),
  });

  const recent = useQuery({
    queryKey: ["admin-posts", "", "", ""],
    queryFn: () => apiGet("/admin/posts"),
  });

  const s = stats.data;

  const tiles = [
    {
      label: isAdmin ? "All Posts" : "My Posts",
      value: s?.posts,
      to: "/admin/posts",
      icon: FileText,
    },
    {
      label: "Published",
      value: s?.published,
      to: "/admin/posts?status=published",
      icon: TrendingUp,
    },
    {
      label: "Drafts",
      value: s?.drafts,
      to: "/admin/posts?status=draft",
      icon: FileText,
    },
    {
      label: "Scheduled",
      value: s?.scheduled,
      to: "/admin/posts?status=scheduled",
      icon: Clock,
    },
    {
      label: "Gallery Images",
      value: s?.media,
      to: "/admin/media",
      icon: Image,
    },

    ...(isAdmin
      ? [
          {
            label: "Lists",
            value: s?.lists,
            to: "/admin/lists",
            icon: ListOrdered,
          },
          {
            label: "Categories",
            value: s?.categories,
            to: "/admin/categories",
            icon: FolderTree,
          },
          {
            label: "Newsletter Subscribers",
            value: s?.subscribers,
            to: "/admin/inbox?tab=subscribers",
            icon: Mail,
          },
          {
            label: "Get Featured Submissions",
            value: s?.nominations,
            to: "/admin/inbox",
            icon: Users,
          },
        ]
      : []),
  ];

  return (
    <div
      className="w-full"
      data-testid="admin-dashboard"
    >
      {/* HEADER */}

      <DashboardHeader
        eyebrow="Dashboard"
        title={`Good to see you${
          me.name ? `, ${me.name.split(" ")[0]}` : ""
        }.`}
        actions={
          <Link
            to="/admin/posts/new"
            className={blackBtn}
            data-testid="dashboard-add-post-btn"
          >
            <Plus className="size-4" />
            Add Post
          </Link>
        }
      />

      {/* STATISTICS */}

      <section className="mb-14">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-black">
              Overview
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Your newsroom performance at a glance.
            </p>
          </div>

          <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Live Statistics
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tiles.map((tile) => {
            const Icon = tile.icon;

            const content = (
              <div className="relative flex h-full min-h-[155px] flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-gray-400 hover:shadow-lg">

                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500">
                    {tile.label}
                  </p>

                  <div className="flex size-9 items-center justify-center rounded-lg bg-gray-100">
                    <Icon className="size-[17px] text-black" strokeWidth={1.8} />
                  </div>
                </div>

                <div>
                  <p className="font-heading text-4xl font-semibold tracking-tight text-black">
                    {tile.value ?? "—"}
                  </p>

                  <p className="mt-2 text-[11px] text-gray-400">
                    View details
                  </p>
                </div>
              </div>
            );

            const id = `dashboard-stat-${tile.label
              .toLowerCase()
              .replace(/[^a-z]+/g, "-")}`;

            return tile.to ? (
              <Link
                key={tile.label}
                to={tile.to}
                data-testid={id}
                className="block"
              >
                {content}
              </Link>
            ) : (
              <div key={tile.label} data-testid={id}>
                {content}
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY EDITED */}

      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-black">
              Recently Edited
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Your latest updated articles and posts.
            </p>
          </div>

          <Link
            to="/admin/posts"
            className="inline-flex items-center gap-2 text-xs font-semibold text-black transition hover:underline"
          >
            View All Posts
            <ExternalLink className="size-3.5" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

          {recent.isLoading && (
            <div className="px-5 py-8 text-sm text-gray-500">
              Loading recent posts...
            </div>
          )}

          {(recent.data ?? []).slice(0, 6).map((post) => (
            <Link
              key={post.id}
              to={`/admin/posts/${post.id}`}
              className="group flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 transition hover:bg-gray-50 last:border-b-0 sm:flex-row sm:items-center"
              data-testid={`dashboard-recent-${post.id}`}
            >
              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-semibold text-black transition group-hover:underline sm:text-[15px]">
                  {post.title}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  <span className="capitalize">
                    {post.type}
                  </span>

                  <span className="mx-2 text-gray-300">
                    ·
                  </span>

                  {post.category || "Uncategorised"}
                </p>
              </div>

              <StatusBadge status={post.status} />
            </Link>
          ))}

          {recent.data?.length === 0 && (
            <div className="px-5 py-12 text-center">
              <FileText className="mx-auto size-8 text-gray-300" />

              <p className="mt-3 text-sm font-medium text-black">
                No posts yet
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Write your first article to get started.
              </p>
            </div>
          )}

          {recent.isError && (
            <p className="px-5 py-6 text-sm text-red-600">
              Could not load recent posts.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

// ========================================
// STATUS BADGE
// ========================================

export function StatusBadge({ status }) {
  const styles = {
    published: "bg-green-50 text-green-700 border-green-200",
    scheduled: "bg-blue-50 text-blue-700 border-blue-200",
    draft: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
        styles[status] || styles.draft
      )}
    >
      {status}
    </span>
  );
}

// ========================================
// MANAGE POSTS
// ========================================

export function PostsList() {
  const { isAdmin } = useAdmin();

  const qc = useQueryClient();

  const initialStatus =
    new URLSearchParams(window.location.search).get("status") ?? "";

  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [type, setType] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const sp = new URLSearchParams();

  if (q) sp.set("q", q);
  if (status) sp.set("status", status);
  if (type) sp.set("type", type);

  const posts = useQuery({
    queryKey: ["admin-posts", q, status, type],
    queryFn: () => apiGet(`/admin/posts?${sp.toString()}`),
  });

  const del = useMutation({
    mutationFn: (id) => apiDelete(`/admin/posts/${id}`),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      qc.invalidateQueries({ queryKey: ["stories"] });
      qc.invalidateQueries({ queryKey: ["news"] });

      toast.success("Post deleted");
      setToDelete(null);
    },

    onError: (e) => {
      toast.error(errorMessage(e, "Could not delete"));
    },
  });

  return (
    <div data-testid="admin-posts-page">

      {/* HEADER */}

      <DashboardHeader
        eyebrow={isAdmin ? "All Authors" : "Your Posts Only"}
        title="Manage Posts"
        actions={
          <Link
            to="/admin/posts/new"
            className={blackBtn}
            data-testid="posts-add-btn"
          >
            <Plus className="size-4" />
            Add Post
          </Link>
        }
      />

      {/* SEARCH AND FILTERS */}

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-[1fr_180px_180px]">

        <label className="relative">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />

          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title, founder, company or author"
            className={cn(inputStyle, "pl-11")}
            data-testid="posts-search-input"
          />
        </label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={inputStyle}
          data-testid="posts-status-filter"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="scheduled">Scheduled</option>
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={inputStyle}
          data-testid="posts-type-filter"
        >
          <option value="">All Types</option>
          <option value="story">Stories</option>
          <option value="interview">Interviews</option>
          <option value="news">News</option>
        </select>
      </div>

      {/* POSTS TABLE */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="overflow-x-auto">

          <table
            className="w-full min-w-[850px] text-left text-sm"
            data-testid="posts-table"
          >

            <thead className="border-b border-gray-200 bg-gray-50">
              <tr className="text-[10px] font-bold uppercase tracking-[0.13em] text-gray-500">

                <th className="px-5 py-4">Title</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Author</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4 text-right">Actions</th>

              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {posts.isLoading && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                    Loading posts...
                  </td>
                </tr>
              )}

              {posts.isError && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-red-600">
                    Could not load posts.
                  </td>
                </tr>
              )}

              {posts.data?.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                    data-testid="posts-empty"
                  >
                    No posts match your search.
                  </td>
                </tr>
              )}

              {(posts.data ?? []).map((post) => (
                <tr
                  key={post.id}
                  className="transition hover:bg-gray-50"
                  data-testid={`posts-row-${post.id}`}
                >

                  <td className="max-w-xs px-5 py-4">
                    <Link
                      to={`/admin/posts/${post.id}`}
                      className="line-clamp-2 font-semibold text-black transition hover:underline"
                    >
                      {post.title}
                    </Link>
                  </td>

                  <td className="px-5 py-4 capitalize text-gray-600">
                    {post.type}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {post.category || "—"}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {post.author || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={post.status} />
                  </td>

                  <td className="px-5 py-4 text-xs text-gray-500">
                    {post.status === "scheduled" && post.scheduled_at
                      ? new Date(post.scheduled_at).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : post.published_at || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">

                      {post.status === "published" && (
                        <a
                          href={`/story/${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="grid size-9 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-black"
                          aria-label="View live"
                          data-testid={`posts-view-${post.id}`}
                        >
                          <ExternalLink className="size-4" />
                        </a>
                      )}

                      <Link
                        to={`/admin/posts/${post.id}`}
                        className="grid size-9 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-black"
                        aria-label="Edit"
                        data-testid={`posts-edit-${post.id}`}
                      >
                        <PenSquare className="size-4" />
                      </Link>

                      <button
                        onClick={() => setToDelete(post)}
                        className="grid size-9 place-items-center rounded-lg text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete"
                        data-testid={`posts-delete-${post.id}`}
                      >
                        <Trash2 className="size-4" />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>

      {/* DELETE DIALOG */}

      <Dialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <DialogContent
          className="rounded-xl border border-gray-200 bg-white p-6 text-black shadow-2xl"
          data-testid="posts-delete-dialog"
        >

          <DialogTitle className="text-xl font-semibold text-black">
            Delete this post?
          </DialogTitle>

          <DialogDescription className="mt-2 text-sm leading-6 text-gray-500">
            "{toDelete?.title}" will be removed from the website and search engines will be told it's gone.
          </DialogDescription>

          <div className="mt-7 flex justify-end gap-3">

            <button
              className={outlineBtn}
              onClick={() => setToDelete(null)}
              data-testid="posts-delete-cancel"
            >
              Cancel
            </button>

            <button
              className={dangerBtn}
              onClick={() => toDelete && del.mutate(toDelete.id)}
              disabled={del.isPending}
              data-testid="posts-delete-confirm"
            >
              <Trash2 className="size-3.5" />

              {del.isPending ? "Deleting..." : "Delete"}
            </button>

          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
