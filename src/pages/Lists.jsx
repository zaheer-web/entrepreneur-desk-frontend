import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, ChevronDown, MapPin, Search } from "lucide-react";
import { useList, useLists } from "@/libs/queries";
import {
  EmptyNote,
  Eyebrow,
  SkeletonBlock,
} from "@/components/shared/StoryCard";
import { cn } from "@/libs/utils";
import { useSeo } from "@/libs/seo";

function formatCount(list, detail) {
  return Number(list?.count ?? detail?.count ?? list?.entries?.length ?? detail?.entries?.length ?? 0);
}

// Uploaded images may be stored as a relative backend path (for example,
// /uploads/cover.jpg). Resolve those paths against the backend, not Vite's
// frontend origin, otherwise the browser requests localhost:5173 and gets 404.
function resolveMediaUrl(value) {
  if (!value || typeof value !== "string") return "";
  const path = value.trim();
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || /^(data|blob):/i.test(path)) return path;

  const apiUrl = import.meta.env.VITE_API_URL || "";
  let backendOrigin = "";
  try {
    backendOrigin = apiUrl ? new URL(apiUrl, window.location.origin).origin : window.location.origin;
  } catch {
    backendOrigin = window.location.origin;
  }

  return `${backendOrigin}/${path.replace(/^\/+/, "")}`;
}

function ListCard({ list, onClick }) {
  // The list index endpoint may return only summary fields. Fetch the selected
  // list record as well so its cover_image is available even in that response.
  const detailQuery = useList(list.slug);
  const [imageFailed, setImageFailed] = useState(false);
  const imageValue = list.cover_image || detailQuery.data?.cover_image ||
    list.entries?.[0]?.image || detailQuery.data?.entries?.[0]?.image || "";
  const cover = resolveMediaUrl(imageValue);

  useEffect(() => setImageFailed(false), [cover]);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group overflow-hidden rounded-sm border border-white/10 bg-[#151515] text-left transition duration-300 hover:-translate-y-1 hover:border-[#d4af37]/60 hover:shadow-[0_18px_55px_rgba(0,0,0,0.35)]"
      data-testid={`list-card-${list.slug}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">
        {cover && !imageFailed ? (
          <img
            src={cover}
            alt={list.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.16),transparent_65%),#171717]">
            <span className="font-heading text-5xl font-semibold tracking-tight text-[#d4af37]/70">
              {String(list.year || "LIST").slice(0, 4)}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-sm">
          {list.year || "Featured List"}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-[#d4af37] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-black">
          {formatCount(list, detailQuery.data)} {formatCount(list, detailQuery.data) === 1 ? "Entry" : "Entries"}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <h2 className="font-heading text-2xl font-semibold leading-tight text-white transition-colors group-hover:text-[#e7cc70] sm:text-3xl">
          {list.title}
        </h2>
        {list.description && (
          <p className="mt-3 line-clamp-2 min-h-[2.8rem] text-sm leading-relaxed text-zinc-400">
            {list.description}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            Explore the list
          </span>
          <span className="grid size-9 place-items-center rounded-full border border-[#d4af37]/50 text-[#d4af37] transition group-hover:bg-[#d4af37] group-hover:text-black">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </button>
  );
}

function ListsOverview({ lists, loading, onSelect }) {
  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b border-hairline">
        <div className="pointer-events-none absolute -left-40 top-0 h-full w-2/3 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.12),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 lg:px-8">
          <Eyebrow>The Lists</Eyebrow>
          <div className="mt-5 max-w-3xl">
            <h1 className="font-heading text-5xl font-semibold leading-[0.98] tracking-tight text-white sm:text-7xl">
              Rankings &amp; <span className="italic text-[#d4af37]">Collections</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover the people, founders and companies shaping industries and changing the way the world works.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d4af37]">Explore collections</p>
            <h2 className="mt-2 font-heading text-2xl font-semibold text-white sm:text-3xl">All Lists</h2>
          </div>
          {!loading && (
            <span className="font-mono text-xs uppercase tracking-wider text-zinc-500">
              {lists.length} {lists.length === 1 ? "Collection" : "Collections"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonBlock key={index} className="aspect-[4/4.5]" />
            ))}
          </div>
        ) : lists.length === 0 ? (
          <EmptyNote testId="lists-empty-state">
            No lists are available right now. Please check back soon.
          </EmptyNote>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="lists-card-grid">
            {lists.map((list) => (
              <ListCard key={list.id || list.slug} list={list} onClick={() => onSelect(list.slug)} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function ListDetail({ list, entries, loading, onBack }) {
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("All");

  const industries = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(entries.map((entry) => entry.industry).filter(Boolean))
      ).sort(),
    ],
    [entries]
  );

  const filtered = entries.filter((entry) => {
    const matchIndustry =
      industry === "All" || entry.industry === industry;

    const term = q.trim().toLowerCase();

    const searchable = [
      entry.name,
      entry.company,
      entry.country,
      entry.industry,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return matchIndustry && (!term || searchable.includes(term));
  });

  return (
    <main className="min-h-screen bg-background">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-hairline">

        {list.cover_image && (
          <div className="absolute inset-0">
            <img
              src={resolveMediaUrl(list.cover_image)}
              alt=""
              className="h-full w-full object-cover opacity-[0.12]"
            />

            <div className="absolute inset-0 bg-background/90" />
          </div>
        )}

        <div className="pointer-events-none absolute -left-40 top-0 h-full w-2/3 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.10),transparent_65%)]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">

          <button
            type="button"
            onClick={onBack}
            className="mb-16 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground hover:text-gold"
          >
            <ArrowLeft className="size-4" />
            All Lists
          </button>

          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
            {list.year} Edition
          </p>

          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">

            <h1 className="font-heading text-5xl font-semibold leading-[0.94] text-white sm:text-7xl lg:col-span-8">
              {list.title}
            </h1>

            <div className="lg:col-span-4">

              <p className="font-serif text-lg italic leading-relaxed text-muted-foreground">
                {list.description}
              </p>

              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                {entries.length} Honourees
              </p>

            </div>
          </div>
        </div>
      </section>

      {/* FOUNDERS SECTION */}
      <section className="bg-background">

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

          {/* FILTERS */}
          <div className="mb-10 flex flex-col gap-5 border-b border-hairline pb-6 md:flex-row md:items-center md:justify-between">

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                The Honourees
              </p>

              <h2 className="mt-2 font-heading text-3xl text-white">
                Meet the Leaders
              </h2>
            </div>

            <div className="flex flex-col gap-4">

              <div className="flex flex-wrap gap-2">

                {industries.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setIndustry(item)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-wider transition",
                      industry === item
                        ? "border-gold bg-gold text-ink"
                        : "border-hairline text-muted-foreground hover:border-gold hover:text-white"
                    )}
                  >
                    {item}
                  </button>
                ))}

              </div>

              <label className="flex items-center gap-2 border-b border-white/20 pb-2 focus-within:border-gold">

                <Search className="size-4 text-gold" />

                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search honourees..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
                />

              </label>

            </div>
          </div>

          <p className="mb-5 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Showing {filtered.length} of {entries.length} Honourees
          </p>

          {/* ALL ACCORDIONS OPEN BY DEFAULT */}
          {loading ? (
            <div className="space-y-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyNote>
              No honourees match this filter.
            </EmptyNote>
          ) : (

            <div className="border-t border-hairline">

              {filtered.map((entry, index) => {

                const rank = entry.rank ?? index + 1;

                return (

                  <article
                    key={`${rank}-${entry.name}`}
                    className="border-b border-hairline"
                  >

                    {/* FOUNDER HEADER */}
                    <div className="grid grid-cols-[65px_minmax(0,1fr)] gap-4 py-7 sm:grid-cols-[110px_minmax(0,1fr)] sm:gap-6 sm:py-9">

                      <span className="font-heading text-4xl leading-none text-gold sm:text-6xl">
                        {String(rank).padStart(2, "0")}
                      </span>

                      <div>
                        <h3 className="font-heading text-2xl text-white sm:text-4xl">
                          {entry.name}
                        </h3>

                        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground sm:text-[10px]">
                          {[entry.company, entry.industry]
                            .filter(Boolean)
                            .join(" — ")}
                        </p>
                      </div>

                    </div>

                    {/* ALWAYS VISIBLE DETAILS */}
                    <div className="grid gap-7 pb-10 pl-[79px] sm:grid-cols-[365px_minmax(0,1fr)] sm:gap-12 sm:pb-14 sm:pl-[136px]">

                      {/* FOUNDER IMAGE */}
                      <div className="relative aspect-[4/5] w-full max-w-[365px] overflow-hidden bg-card">

                        {entry.image ? (
                          <img
                            src={resolveMediaUrl(entry.image)}
                            alt={entry.name}
                            loading="lazy"
                            className="h-full w-full object-cover grayscale transition duration-700 hover:grayscale-0"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="grid h-full place-items-center bg-zinc-900">
                            <span className="font-heading text-7xl text-gold">
                              {entry.name?.charAt(0)}
                            </span>
                          </div>
                        )}

                        <span className="absolute bottom-3 left-3 bg-black/80 px-3 py-1 font-mono text-xs text-gold">
                          NO. {String(rank).padStart(2, "0")}
                        </span>

                      </div>

                      {/* FOUNDER INFORMATION */}
                      <div className="flex flex-col justify-center">

                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                          {entry.industry || "Featured Honouree"}
                        </p>

                        <h2 className="mt-3 font-heading text-3xl font-semibold text-white sm:text-5xl">
                          {entry.name}
                        </h2>

                        {entry.company && (
                          <p className="mt-3 text-sm text-muted-foreground">
                            {entry.company}
                          </p>
                        )}

                        {entry.highlight && (
                          <p className="mt-7 max-w-2xl font-serif text-lg italic leading-relaxed text-zinc-300">
                            {entry.highlight}
                          </p>
                        )}

                        <div className="mt-8 grid max-w-xl grid-cols-2 gap-6 border-t border-hairline pt-6">

                          {entry.metric && (
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                                Milestone
                              </p>

                              <p className="mt-2 text-sm text-white">
                                {entry.metric}
                              </p>
                            </div>
                          )}

                          {entry.country && (
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                                Based In
                              </p>

                              <p className="mt-2 flex items-center gap-2 text-sm text-white">
                                <MapPin className="size-4 text-gold" />
                                {entry.country}
                              </p>
                            </div>
                          )}

                          {entry.age != null && (
                            <div>
                              <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                                Age
                              </p>

                              <p className="mt-2 text-sm text-white">
                                {entry.age}
                              </p>
                            </div>
                          )}

                        </div>

                        {entry.post_slug && (
                          <Link
                            to={`/story/${entry.post_slug}`}
                            className="mt-8 inline-flex items-center gap-2 self-start border-b border-gold pb-2 font-mono text-[10px] uppercase tracking-widest text-gold hover:text-white"
                          >
                            Read The Story
                            <ArrowUpRight className="size-4" />
                          </Link>
                        )}

                      </div>

                    </div>

                  </article>

                );
              })}

            </div>
          )}

        </div>
      </section>

    </main>
  );
}

export default function Lists() {
  const [params, setParams] = useSearchParams();
  const listsQuery = useLists();
  const available = listsQuery.isError ? [] : (listsQuery.data ?? []);
  const slug = params.get("list");
  const listQuery = useList(slug || available[0]?.slug || "30-under-30");
  const list = listQuery.isError ? null : listQuery.data;
  const entries = list?.entries ?? [];

  useSeo({
    title: slug && list ? (list.seo_title || `${list.title} ${list.year}`) : "The Lists",
    description: slug && list ? (list.meta_description || list.description) : "Explore curated rankings and editorial collections.",
    image: slug && list ? (list.cover_image || entries[0]?.image) : undefined,
    ready: !listsQuery.isLoading && (!slug || !listQuery.isLoading),
  });

  const selectList = (selectedSlug) => {
    setParams({ list: selectedSlug });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToOverview = () => {
    setParams({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!slug) {
    return (
      <ListsOverview
        lists={available}
        loading={listsQuery.isLoading}
        onSelect={selectList}
      />
    );
  }

  if (listQuery.isLoading) {
    return (
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SkeletonBlock className="mb-8 h-12 w-2/3" />
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => <SkeletonBlock key={index} className="aspect-[3/4]" />)}
        </div>
      </main>
    );
  }

  if (!list) {
    return (
      <main className="mx-auto min-h-screen max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <button type="button" onClick={backToOverview} className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft className="size-4" /> Back to all lists</button>
        <EmptyNote testId="list-not-found">This list could not be found or is no longer available.</EmptyNote>
      </main>
    );
  }

  return <ListDetail list={list} entries={entries} loading={listQuery.isLoading} onBack={backToOverview} />;
}
