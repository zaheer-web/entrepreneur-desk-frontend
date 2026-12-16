import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, MapPin, Search } from "lucide-react";
import { useList, useLists } from "@/libs/queries";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const [selected, setSelected] = useState(null);

  const industries = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((entry) => entry.industry).filter(Boolean))).sort()],
    [entries]
  );

  const filtered = entries.filter((entry) => {
    const matchIndustry = industry === "All" || entry.industry === industry;
    const term = q.trim().toLowerCase();
    const searchable = [entry.name, entry.company, entry.country, entry.industry]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return matchIndustry && (!term || searchable.includes(term));
  });

  return (
    <>
      <section className="relative overflow-hidden border-b border-hairline">
        {list.cover_image && (
          <div className="absolute inset-0">
            <img src={resolveMediaUrl(list.cover_image)} alt="" className="h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/75" />
          </div>
        )}
        <div className="pointer-events-none absolute -left-40 top-0 h-full w-2/3 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.10),transparent_65%)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="mb-9 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-[#e7cc70]"
            data-testid="lists-back-button"
          >
            <ArrowLeft className="size-4" /> Back to all lists
          </button>
          <Eyebrow>The Lists · {list.year}</Eyebrow>
          <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:items-end">
            <h1 className="font-heading text-5xl font-semibold leading-[0.95] tracking-tight text-white sm:text-7xl lg:col-span-8" data-testid="list-title">
              {list.title}
            </h1>
            <p className="font-serif text-lg italic leading-relaxed text-muted-foreground lg:col-span-4" data-testid="list-description">
              {list.description}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
        <div className="sticky top-16 z-20 -mx-4 flex flex-col gap-4 border-b border-hairline bg-background/90 px-4 py-4 backdrop-blur-xl sm:-mx-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:-mx-8 lg:px-8">
          <div className="flex flex-wrap gap-2" data-testid="list-industry-filters">
            {industries.map((item) => (
              <button
                key={item}
                onClick={() => setIndustry(item)}
                className={cn(
                  "rounded-full border px-3.5 py-1 text-xs transition",
                  industry === item
                    ? "border-gold bg-gold text-ink"
                    : "border-hairline text-muted-foreground hover:border-gold/50 hover:text-white"
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 border-b border-white/20 pb-1.5 focus-within:border-gold md:w-72">
            <Search className="size-4 text-gold" />
            <input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search name, company, country"
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              data-testid="list-search-input"
            />
          </label>
        </div>

        <p className="mb-8 mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500" data-testid="list-results-count">
          Showing {filtered.length} of {entries.length} entries
        </p>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => <SkeletonBlock key={index} className="aspect-[3/4]" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyNote testId="list-empty-state">No entries match this filter.</EmptyNote>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-5" data-testid="list-grid">
            {filtered.map((entry, index) => (
              <button key={`${entry.rank ?? index}-${entry.name}`} onClick={() => setSelected(entry)} className="group text-left" data-testid={`list-entry-${entry.rank ?? index + 1}`}>
                <div className="relative aspect-[3/4] overflow-hidden bg-card">
                  {entry.image ? (
                    <img src={resolveMediaUrl(entry.image)} alt={entry.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} className="h-full w-full object-cover grayscale transition-[filter,transform] duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0" />
                  ) : (
                    <div className="grid h-full place-items-center bg-zinc-900 font-heading text-4xl text-[#d4af37]">{entry.name?.slice(0, 1)}</div>
                  )}
                  <span className="absolute left-3 top-3 font-heading text-3xl italic text-white mix-blend-difference">{String(entry.rank ?? index + 1).padStart(2, "0")}</span>
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <p className="mt-4 font-heading text-lg leading-tight text-white transition-colors group-hover:text-gold-soft">{entry.name}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{entry.company}</p>
                <div className="mt-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                  {entry.age != null && <><span className="text-gold">{entry.age}</span><span>·</span></>}
                  <span>{entry.industry}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-24 grid gap-6 border border-gold/30 bg-[linear-gradient(135deg,rgba(212,175,55,0.08),transparent_60%)] p-8 sm:p-12 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <Eyebrow>Nominations open</Eyebrow>
            <p className="mt-3 font-heading text-3xl leading-tight text-white sm:text-4xl">Know someone who belongs on next year&apos;s list?</p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link to="/get-featured" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-ink transition-colors hover:bg-gold-hover">
              Nominate <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl gap-0 overflow-hidden rounded-sm border-hairline bg-popover p-0 sm:max-w-2xl" data-testid="list-entry-dialog">
          {selected && (
            <div className="grid sm:grid-cols-2">
              <div className="aspect-[3/4] bg-zinc-900 sm:aspect-auto">
                {selected.image && <img src={resolveMediaUrl(selected.image)} alt={selected.name} onError={(event) => { event.currentTarget.style.display = "none"; }} className="h-full w-full object-cover" />}
              </div>
              <div className="flex flex-col p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">No. {String(selected.rank ?? "").padStart(2, "0")} · {selected.industry}</p>
                <DialogTitle className="mt-4 font-heading text-3xl font-semibold leading-tight text-white" data-testid="list-dialog-name">{selected.name}</DialogTitle>
                <p className="mt-1 text-muted-foreground">{selected.age != null ? `${selected.age} · ` : ""}Founder, {selected.company}</p>
                <DialogDescription className="mt-6 font-serif text-lg italic leading-relaxed text-zinc-300">{selected.highlight}</DialogDescription>
                <div className="mt-auto grid grid-cols-2 gap-4 border-t border-hairline pt-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Milestone</p>
                    <p className="mt-1 font-heading text-lg text-gold">{selected.metric || "—"}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Based in</p>
                    <p className="mt-1 flex items-center gap-1 text-white"><MapPin className="size-3.5 text-gold" />{selected.country || "—"}</p>
                  </div>
                </div>
                {selected.post_slug && (
                  <Link to={`/story/${selected.post_slug}`} className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-ink hover:bg-gold-hover">
                    Read the story <ArrowUpRight className="size-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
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
