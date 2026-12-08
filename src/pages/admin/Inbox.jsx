
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  Download,
  Mail,
  ChevronDown,
  ChevronUp,
  Building2,
  CalendarDays,
  Globe,
  UserRound,
  Inbox,
  Users,
  ExternalLink,
} from "lucide-react";

import { apiDownload, apiGet } from "@/libs/api";
import { PageHeader } from "@/components/admin/Field";
import { AdminOnly } from "@/components/admin/AdminLayout";
import { cn } from "@/libs/utils";

const fmt = (d) =>
  d
    ? new Date(d).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

// ========================================
// BUTTON STYLES
// ========================================

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-black hover:text-black";

// ========================================
// EMPTY STATE
// ========================================

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-gray-100">
        <Icon className="size-7 text-gray-400" strokeWidth={1.5} />
      </div>

      <h3 className="mt-5 text-base font-semibold text-black">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {description}
      </p>
    </div>
  );
}

// ========================================
// LOADING STATE
// ========================================

function LoadingState() {
  return (
    <div className="flex items-center justify-center gap-3 px-5 py-14">
      <div className="size-5 animate-spin rounded-full border-2 border-gray-200 border-t-black" />

      <span className="text-sm text-gray-500">
        Loading data...
      </span>
    </div>
  );
}

// ========================================
// INBOX COMPONENT
// ========================================

function InboxInner() {
  const [params, setParams] = useSearchParams();

  const tab =
    params.get("tab") === "subscribers"
      ? "subscribers"
      : "submissions";

  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);

  // Fetch submissions
  const noms = useQuery({
    queryKey: ["admin-nominations"],
    queryFn: () => apiGet("/admin/nominations"),
  });

  // Fetch subscribers
  const subs = useQuery({
    queryKey: ["admin-subscribers"],
    queryFn: () => apiGet("/admin/subscribers"),
  });

  // CSV DOWNLOAD
  const download = async () => {
    setBusy(true);

    try {
      if (tab === "submissions") {
        await apiDownload(
          "/admin/nominations.csv",
          "get-featured-submissions.csv"
        );
      } else {
        await apiDownload(
          "/admin/subscribers.csv",
          "newsletter-subscribers.csv"
        );
      }

      toast.success("CSV exported successfully.");
    } catch {
      toast.error("Export failed — try again.");
    } finally {
      setBusy(false);
    }
  };

  // TAB CONFIGURATION
  const tabs = [
    {
      id: "submissions",
      label: "Get Featured Submissions",
      count: noms.data?.length ?? 0,
      icon: Inbox,
    },
    {
      id: "subscribers",
      label: "Newsletter Subscribers",
      count: subs.data?.length ?? 0,
      icon: Users,
    },
  ];

  return (
    <div
      className="w-full"
      data-testid="admin-inbox-page"
    >

      {/* ================================= */}
      {/* PAGE HEADER */}
      {/* ================================= */}

      <PageHeader
        eyebrow="Reader Inbox"
        title="Inbox"
        actions={
          <button
            className={primaryBtn}
            onClick={download}
            disabled={busy}
            data-testid="inbox-export-btn"
          >
            <Download className="size-4" />

            {busy ? "Exporting..." : "Export CSV"}
          </button>
        }
      />

      {/* ================================= */}
      {/* SUMMARY CARDS */}
      {/* ================================= */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
              Featured Submissions
            </p>

            <p className="mt-3 font-heading text-3xl font-semibold text-black">
              {noms.data?.length ?? "—"}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Founder and company submissions
            </p>
          </div>

          <div className="flex size-12 items-center justify-center rounded-xl bg-gray-100">
            <Inbox className="size-5 text-black" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">
              Newsletter Subscribers
            </p>

            <p className="mt-3 font-heading text-3xl font-semibold text-black">
              {subs.data?.length ?? "—"}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Total newsletter subscribers
            </p>
          </div>

          <div className="flex size-12 items-center justify-center rounded-xl bg-gray-100">
            <Users className="size-5 text-black" />
          </div>
        </div>

      </div>

      {/* ================================= */}
      {/* TABS */}
      {/* ================================= */}

      <div
        className="mb-6 flex flex-col gap-2 border-b border-gray-200 sm:flex-row"
        data-testid="inbox-tabs"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;

          return (
            <button
              key={t.id}
              onClick={() =>
                setParams(
                  t.id === "subscribers"
                    ? { tab: "subscribers" }
                    : {}
                )
              }
              className={cn(
                "flex items-center justify-center gap-2 border-b-2 px-4 py-4 text-xs font-semibold transition sm:justify-start",
                active
                  ? "border-black text-black"
                  : "border-transparent text-gray-500 hover:text-black"
              )}
              data-testid={`inbox-tab-${t.id}`}
            >
              <Icon className="size-4" />

              {t.label}

              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px]",
                  active
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-600"
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* INFO */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-xs text-gray-500">
          Export your data to Excel, Google Sheets or Numbers.
        </p>

        <span className="hidden rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500 sm:block">
          CSV Export
        </span>
      </div>

      {/* ================================= */}
      {/* FEATURED SUBMISSIONS */}
      {/* ================================= */}

      {tab === "submissions" && (
        <section
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
          data-testid="inbox-submissions"
        >

          {/* SECTION HEADER */}

          <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-black">
                Get Featured Submissions
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Review founder and company pitches.
              </p>
            </div>

            <Inbox className="size-5 text-gray-400" />
          </div>

          {/* LOADING */}

          {noms.isLoading && <LoadingState />}

          {/* ERROR */}

          {noms.isError && (
            <div className="px-5 py-8 text-sm text-red-600">
              Could not load submissions. Please refresh and try again.
            </div>
          )}

          {/* SUBMISSIONS */}

          {(noms.data ?? []).map((n) => {
            const expanded = open === n.id;

            return (
              <div
                key={n.id}
                className="border-b border-gray-100 last:border-b-0"
                data-testid={`inbox-submission-${n.id}`}
              >

                {/* SUBMISSION ROW */}

                <button
                  onClick={() =>
                    setOpen(expanded ? null : n.id)
                  }
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-gray-50"
                >

                  <div className="flex min-w-0 items-start gap-4">

                    <div className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 sm:flex">
                      <UserRound className="size-5 text-gray-500" />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="truncate text-sm font-semibold text-black">
                        {n.full_name}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">

                        <span className="inline-flex items-center gap-1">
                          <Building2 className="size-3" />
                          {n.company || "No company"}
                        </span>

                        <span className="text-gray-300">·</span>

                        <span>{n.email}</span>

                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">

                        <span>
                          {n.industry || "No industry"}
                        </span>

                        <span>·</span>

                        <span>{fmt(n.created_at)}</span>

                      </div>

                    </div>

                  </div>

                  <div className="flex shrink-0 items-center gap-2">

                    <span className="hidden text-xs font-semibold text-gray-500 sm:block">
                      {expanded ? "Hide Details" : "Read Pitch"}
                    </span>

                    <div className="flex size-8 items-center justify-center rounded-full border border-gray-200 bg-white">
                      {expanded ? (
                        <ChevronUp className="size-4 text-black" />
                      ) : (
                        <ChevronDown className="size-4 text-gray-500" />
                      )}
                    </div>

                  </div>

                </button>

                {/* EXPANDED DETAILS */}

                {expanded && (
                  <div className="border-t border-gray-200 bg-gray-50 px-5 py-6 sm:px-8">

                    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">

                      {/* PITCH */}

                      <div>

                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-gray-500">
                          Submission Pitch
                        </p>

                        <div
                          className="rounded-xl border border-gray-200 bg-white p-5 text-sm leading-7 text-gray-700"
                          data-testid={`inbox-pitch-${n.id}`}
                        >
                          <p className="whitespace-pre-wrap">
                            {n.pitch || "No pitch provided."}
                          </p>
                        </div>

                      </div>

                      {/* DETAILS */}

                      <div className="space-y-4">

                        <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-gray-500">
                          Contact Information
                        </p>

                        <div className="rounded-xl border border-gray-200 bg-white p-4">

                          <div className="flex items-start gap-3">
                            <UserRound className="mt-0.5 size-4 shrink-0 text-gray-400" />

                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Role
                              </p>

                              <p className="mt-1 text-sm text-black">
                                {n.role || "—"}
                              </p>
                            </div>
                          </div>

                          <div className="my-4 border-t border-gray-100" />

                          <div className="flex items-start gap-3">
                            <Building2 className="mt-0.5 size-4 shrink-0 text-gray-400" />

                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Company
                              </p>

                              <p className="mt-1 text-sm text-black">
                                {n.company || "—"}
                              </p>
                            </div>
                          </div>

                          <div className="my-4 border-t border-gray-100" />

                          <div className="flex items-start gap-3">
                            <Mail className="mt-0.5 size-4 shrink-0 text-gray-400" />

                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Email
                              </p>

                              <p className="mt-1 break-all text-sm text-black">
                                {n.email}
                              </p>
                            </div>
                          </div>

                          <div className="my-4 border-t border-gray-100" />

                          <div className="flex items-start gap-3">
                            <Globe className="mt-0.5 size-4 shrink-0 text-gray-400" />

                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Website
                              </p>

                              {n.website ? (
                                <a
                                  href={n.website}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1 inline-flex max-w-full items-center gap-1 break-all text-sm font-medium text-black underline underline-offset-4 hover:text-gray-500"
                                >
                                  Visit Website
                                  <ExternalLink className="size-3 shrink-0" />
                                </a>
                              ) : (
                                <p className="mt-1 text-sm text-gray-500">
                                  —
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="my-4 border-t border-gray-100" />

                          <div className="flex items-start gap-3">
                            <CalendarDays className="mt-0.5 size-4 shrink-0 text-gray-400" />

                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Submitted
                              </p>

                              <p className="mt-1 text-sm text-black">
                                {fmt(n.created_at)}
                              </p>
                            </div>
                          </div>

                        </div>

                        {/* REPLY BUTTON */}

                        <a
                          href={`mailto:${n.email}?subject=${encodeURIComponent(
                            "Your Entrepreneur Desk submission"
                          )}`}
                          className={cn(primaryBtn, "w-full")}
                          data-testid={`inbox-reply-${n.id}`}
                        >
                          <Mail className="size-4" />
                          Reply by Email
                        </a>

                      </div>

                    </div>
                  </div>
                )}

              </div>
            );
          })}

          {/* EMPTY STATE */}

          {!noms.isLoading &&
            !noms.isError &&
            noms.data?.length === 0 && (
              <EmptyState
                icon={Inbox}
                title="No submissions yet"
                description="When founders submit their stories through Get Featured, their submissions will appear here."
              />
            )}

        </section>
      )}

      {/* ================================= */}
      {/* NEWSLETTER SUBSCRIBERS */}
      {/* ================================= */}

      {tab === "subscribers" && (
        <section
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
          data-testid="inbox-subscribers"
        >

          {/* SECTION HEADER */}

          <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-black">
                Newsletter Subscribers
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                People subscribed to your newsletter.
              </p>
            </div>

            <Mail className="size-5 text-gray-400" />
          </div>

          {/* LOADING */}

          {subs.isLoading && <LoadingState />}

          {/* ERROR */}

          {subs.isError && (
            <div className="px-5 py-8 text-sm text-red-600">
              Could not load subscribers. Please refresh and try again.
            </div>
          )}

          {/* SUBSCRIBERS */}

          {!subs.isLoading &&
            !subs.isError &&
            (subs.data ?? []).map((s) => (
              <div
                key={s.email}
                className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 transition hover:bg-gray-50 last:border-b-0 sm:flex-row sm:items-center"
                data-testid={`inbox-subscriber-${s.email}`}
              >

                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                    <Mail className="size-4 text-gray-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-black">
                      {s.email}
                    </p>

                    <p className="mt-1 text-[11px] text-gray-400">
                      Newsletter subscriber
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-2 pl-[52px] text-xs text-gray-500 sm:pl-0">
                  <CalendarDays className="size-3.5 text-gray-400" />

                  {fmt(s.created_at)}
                </div>

              </div>
            ))}

          {/* EMPTY STATE */}

          {!subs.isLoading &&
            !subs.isError &&
            subs.data?.length === 0 && (
              <EmptyState
                icon={Mail}
                title="No subscribers yet"
                description="Newsletter subscribers will appear here when readers sign up on your website."
              />
            )}

        </section>
      )}

    </div>
  );
}

// ========================================
// PAGE EXPORT
// ========================================

export default function InboxPage() {
  return (
    <AdminOnly>
      <InboxInner />
    </AdminOnly>
  );
}
