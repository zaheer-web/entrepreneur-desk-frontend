
import { useEffect } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useOutletContext,
} from "react-router-dom";

import { Show, UserButton, useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";

import {
  Inbox,
  FileText,
  FolderTree,
  Image,
  LayoutDashboard,
  ListOrdered,
  Settings,
  Users,
  PenSquare,
  ExternalLink,
  Clock,
  Search,
  ChevronRight,
  PanelLeft,
} from "lucide-react";

import { Toaster } from "@/components/ui/sonner";
import { apiGet, setTokenGetter } from "@/libs/api";
import { cn } from "@/libs/utils";

export const useAdmin = () => useOutletContext();

const NAV = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
    admin: false,
    id: "dashboard",
  },
  {
    to: "/admin/posts/new",
    label: "Add Post",
    icon: PenSquare,
    end: true,
    admin: false,
    id: "add-post",
  },
  {
    to: "/admin/posts",
    label: "Manage Posts",
    icon: FileText,
    end: true,
    admin: false,
    id: "posts",
  },
  {
    to: "/admin/inbox",
    label: "Inbox",
    icon: Inbox,
    end: false,
    admin: true,
    id: "inbox",
  },
  {
    to: "/admin/categories",
    label: "Categories",
    icon: FolderTree,
    end: false,
    admin: true,
    id: "categories",
  },
  {
    to: "/admin/lists",
    label: "Manage Lists",
    icon: ListOrdered,
    end: false,
    admin: true,
    id: "lists",
  },
  {
    to: "/admin/media",
    label: "Gallery",
    icon: Image,
    end: false,
    admin: false,
    id: "media",
  },
  {
    to: "/admin/users",
    label: "Users & Authors",
    icon: Users,
    end: false,
    admin: true,
    id: "users",
  },
  {
    to: "/admin/settings",
    label: "Settings",
    icon: Settings,
    end: false,
    admin: true,
    id: "settings",
  },
  {
    to: "/admin/seo",
    label: "SEO Manager",
    icon: Search,
    end: false,
    admin: true,
    id: "seo",
  },
];

function Console() {
  const { getToken } = useAuth();

  setTokenGetter(() => getToken());

  useEffect(() => {
    return () => setTokenGetter(null);
  }, []);

  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => apiGet("/me"),
    retry: 1,
  });

  // Loading
  if (me.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-black" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            Loading newsroom
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (me.isError || !me.data) {
    return (
      <div
        className="grid min-h-screen place-items-center bg-white px-4 text-center"
        data-testid="admin-error"
      >
        <div>
          <h1 className="font-heading text-3xl font-semibold text-black">
            We couldn't load your account.
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Something went wrong while loading your dashboard.
          </p>

          <button
            onClick={() => me.refetch()}
            className="mt-6 rounded-lg bg-black px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gray-800"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Pending access
  if (me.data.role === "pending") {
    return (
      <div
        className="grid min-h-screen place-items-center bg-white px-4"
        data-testid="admin-pending"
      >
        <div className="max-w-md text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gray-100">
            <Clock className="size-7 text-black" />
          </div>

          <h1 className="mt-7 font-heading text-4xl font-semibold text-black">
            Awaiting access
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-500">
            You're signed in as{" "}
            <span className="font-semibold text-black">
              {me.data.email}
            </span>
            . An admin needs to grant you author access before you can write.
          </p>

          <div className="mt-8 flex justify-center">
            <UserButton />
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = me.data.role === "admin";

  return (
    <div className="min-h-screen bg-white text-black lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">

      {/* SIDEBAR */}
      <aside className="relative z-30 flex flex-col border-b border-gray-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">

        {/* BRAND */}
        <div className="border-b border-gray-100 px-6 py-6">
          <NavLink
            to="/admin"
            className="inline-block font-heading text-2xl font-bold tracking-tight text-black"
            data-testid="admin-logo-link"
          >
            Entrepreneur <span className="italic">Desk</span>
          </NavLink>

          <div className="mt-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-black" />

            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gray-400">
              Newsroom · {me.data.role}
            </p>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
            Workspace
          </p>

          <nav
            className="flex gap-1 overflow-x-auto lg:flex-col"
            data-testid="admin-nav"
          >
            {NAV.filter((item) => isAdmin || !item.admin).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                data-testid={`admin-nav-${item.id}`}
                className={({ isActive }) =>
                  cn(
                    "group flex shrink-0 items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-medium transition-all duration-200",
                    isActive
                      ? "bg-black text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:text-black"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        "size-[17px] shrink-0 transition-colors",
                        isActive
                          ? "text-white"
                          : "text-gray-400 group-hover:text-black"
                      )}
                      strokeWidth={1.8}
                    />

                    <span>{item.label}</span>

                    {isActive && (
                      <ChevronRight className="ml-auto size-3.5" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* QUICK LINKS */}
          <div className="mt-9">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Quick Links
            </p>

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-lg px-3.5 py-3 text-[13px] font-medium text-gray-500 transition hover:bg-gray-100 hover:text-black"
              data-testid="admin-view-site-link"
            >
              <ExternalLink className="size-[17px]" strokeWidth={1.8} />
              View Website
            </a>
          </div>
        </div>

        {/* USER PROFILE */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">

            <UserButton />

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-[13px] font-semibold text-black"
                data-testid="admin-user-name"
              >
                {me.data.name || me.data.email}
              </p>

              <p className="mt-0.5 truncate text-[11px] text-gray-500">
                {me.data.email}
              </p>
            </div>

            <div className="rounded-md border border-gray-200 bg-white px-2 py-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
                {me.data.role}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 bg-white">

        {/* TOP HEADER */}
        <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b border-gray-200 bg-white/95 px-5 backdrop-blur sm:px-8 lg:px-10">

          <div className="flex items-center gap-3">
            <div className="hidden size-9 items-center justify-center rounded-lg border border-gray-200 bg-white sm:flex">
              <PanelLeft className="size-4 text-gray-600" />
            </div>

            <div>
              <p className="text-[12px] font-semibold text-black">
                Admin Workspace
              </p>

              <p className="mt-0.5 text-[11px] text-gray-400">
                Entrepreneur Desk / Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 sm:inline-flex">
              {isAdmin ? "Administrator" : "Author"}
            </span>

            <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-white p-1.5 pr-3">
              <UserButton />

              <span className="hidden text-xs font-semibold text-black sm:block">
                {me.data.name || "Account"}
              </span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet
              context={{
                me: me.data,
                isAdmin,
              }}
            />
          </div>
        </div>
      </main>

      <Toaster richColors />
    </div>
  );
}

export default function AdminLayout() {
  return (
    <>
      <Show when="signed-in">
        <Console />
      </Show>

      <Show when="signed-out">
        <Navigate to="/sign-in" replace />
      </Show>
    </>
  );
}

export function AdminOnly({ children }) {
  const { isAdmin } = useAdmin();

  if (!isAdmin) {
    return (
      <div
        className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-sm text-gray-600"
        data-testid="admin-forbidden"
      >
        Only admins can open this section.
      </div>
    );
  }

  return <>{children}</>;
}
