import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MailPlus,
  X,
  Users,
  ShieldCheck,
  UserPlus,
  Clock,
  RefreshCw,
  ChevronDown,
  Mail,
} from "lucide-react";

import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  errorMessage,
} from "@/libs/api";

import {
  Field,
  PageHeader,
  inputCls,
} from "@/components/admin/Field";

import {
  AdminOnly,
  useAdmin,
} from "@/components/admin/AdminLayout";

import { cn } from "@/libs/utils";

const ROLE_HELP = {
  admin: {
    title: "Administrator",
    description:
      "Full access to posts, categories, lists, gallery, users and settings.",
    icon: ShieldCheck,
  },
  author: {
    title: "Author",
    description:
      "Can write, publish and manage their own posts and use the gallery.",
    icon: Users,
  },
  pending: {
    title: "Pending",
    description:
      "Signed up but has no access until an administrator approves them.",
    icon: Clock,
  },
};

const blackBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50";

const whiteBtn =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:border-black hover:bg-gray-50";

const whiteInput =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-black outline-none transition placeholder:text-gray-400 focus:border-black focus:ring-2 focus:ring-black/10";

function UsersInner() {
  const { me } = useAdmin();
  const qc = useQueryClient();

  const [email, setEmail] = useState("");

  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiGet("/users"),
  });

  const invites = useQuery({
    queryKey: ["admin-invites"],
    queryFn: () => apiGet("/admin/invites"),
  });

  const setRole = useMutation({
    mutationFn: ({ id, role }) =>
      apiPatch(`/users/${id}/role`, { role }),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User role updated successfully.");
    },

    onError: (error) =>
      toast.error(errorMessage(error, "Could not change role.")),
  });

  const invite = useMutation({
    mutationFn: (value) =>
      apiPost("/admin/invites", { email: value }),

    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ["admin-invites"] });
      qc.invalidateQueries({ queryKey: ["admin-users"] });

      setEmail("");

      toast.success(
        `${result.email} will become an author when they sign up.`
      );
    },

    onError: (error) =>
      toast.error(errorMessage(error, "Enter a valid email address.")),
  });

  const revoke = useMutation({
    mutationFn: (value) =>
      apiDelete(`/admin/invites/${encodeURIComponent(value)}`),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-invites"] });
      toast.success("Invitation removed.");
    },

    onError: (error) =>
      toast.error(errorMessage(error, "Could not remove invitation.")),
  });

  const teamMembers = users.data?.users ?? [];
  const invitationList = invites.data ?? [];

  const roleCounts = {
    total: teamMembers.length,
    admin: teamMembers.filter((u) => u.role === "admin").length,
    author: teamMembers.filter((u) => u.role === "author").length,
    pending: teamMembers.filter((u) => u.role === "pending").length,
  };

  return (
    <div
      className="min-h-screen space-y-7 bg-white text-black"
      data-testid="admin-users-page"
    >
      {/* PAGE HEADER */}
      <PageHeader
        eyebrow="Team management"
        title="Users & Authors"
      />

      <div className="space-y-7">

        {/* OVERVIEW CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            title="Total members"
            value={users.isLoading ? "—" : roleCounts.total}
            icon={Users}
            description="Registered newsroom users"
          />

          <OverviewCard
            title="Administrators"
            value={users.isLoading ? "—" : roleCounts.admin}
            icon={ShieldCheck}
            description="Full dashboard access"
          />

          <OverviewCard
            title="Authors"
            value={users.isLoading ? "—" : roleCounts.author}
            icon={UserPlus}
            description="Content contributors"
          />

          <OverviewCard
            title="Pending users"
            value={users.isLoading ? "—" : roleCounts.pending}
            icon={Clock}
            description="Awaiting approval"
          />
        </section>

        {/* MAIN CONTENT */}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">

          {/* TEAM SECTION */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-black">
                  Team members
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage access and permissions for your newsroom team.
                </p>
              </div>

              <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600">
                {roleCounts.total} Members
              </span>
            </div>

            {/* TABLE HEADER */}
            <div className="hidden grid-cols-[minmax(0,1fr)_130px] gap-4 border-b border-gray-200 bg-gray-50 px-6 py-3 sm:grid">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                User information
              </p>

              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Access role
              </p>
            </div>

            {/* USERS LIST */}
            <div className="divide-y divide-gray-100">

              {users.isLoading && (
                <div className="space-y-3 p-6">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-lg bg-gray-100"
                    />
                  ))}
                </div>
              )}

              {users.isError && (
                <div className="px-6 py-12 text-center">
                  <p className="font-medium text-black">
                    Could not load team members.
                  </p>

                  <button
                    type="button"
                    onClick={() => users.refetch()}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-black underline"
                  >
                    <RefreshCw className="size-4" />
                    Try again
                  </button>
                </div>
              )}

              {!users.isLoading &&
                !users.isError &&
                teamMembers.map((user) => {
                  const isCurrentUser = user.user_id === me.user_id;

                  return (
                    <div
                      key={user.user_id}
                      className="grid gap-4 px-5 py-4 transition hover:bg-gray-50 sm:grid-cols-[minmax(0,1fr)_130px] sm:items-center sm:px-6"
                      data-testid={`users-row-${user.email || user.user_id}`}
                    >
                      {/* USER DETAILS */}
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-black text-sm font-semibold uppercase text-white">
                          {(user.name || user.email || "U")
                            .charAt(0)}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-black">
                              {user.name || user.email}
                            </p>

                            {isCurrentUser && (
                              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                                YOU
                              </span>
                            )}
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-gray-500">
                            <Mail className="size-3 shrink-0" />
                            {user.email}
                          </p>
                        </div>
                      </div>

                      {/* ROLE SELECT */}
                      <div className="relative">
                        <select
                          value={user.role}
                          onChange={(event) =>
                            setRole.mutate({
                              id: user.user_id,
                              role: event.target.value,
                            })
                          }
                          disabled={setRole.isPending}
                          className={cn(
                            whiteInput,
                            "appearance-none pr-9 font-medium capitalize disabled:opacity-60"
                          )}
                          data-testid={`users-role-select-${user.email || user.user_id}`}
                        >
                          {(users.data?.roles ?? []).map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>

                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-500" />
                      </div>
                    </div>
                  );
                })}

              {!users.isLoading &&
                !users.isError &&
                teamMembers.length === 0 && (
                  <div className="px-6 py-14 text-center">
                    <Users className="mx-auto size-9 text-gray-300" />

                    <h3 className="mt-3 font-semibold text-black">
                      No team members yet
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Registered users will appear here.
                    </p>
                  </div>
                )}
            </div>

            {/* ROLE INFORMATION */}
            <div className="border-t border-gray-200 bg-gray-50 p-5 sm:p-6">
              <h3 className="mb-4 text-sm font-semibold text-black">
                Role permissions
              </h3>

              <div className="grid gap-3 md:grid-cols-3">
                {Object.entries(ROLE_HELP).map(([role, details]) => {
                  const Icon = details.icon;

                  return (
                    <div
                      key={role}
                      className="rounded-lg border border-gray-200 bg-white p-4"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="size-4 text-black" />

                        <h4 className="text-sm font-semibold capitalize text-black">
                          {details.title}
                        </h4>
                      </div>

                      <p className="mt-2 text-xs leading-5 text-gray-500">
                        {details.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* INVITATION SIDEBAR */}
          <aside className="space-y-6">

            {/* INVITE FORM */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

              <div className="border-b border-gray-200 px-5 py-5">
                <div className="mb-3 grid size-11 place-items-center rounded-lg bg-black">
                  <MailPlus className="size-5 text-white" />
                </div>

                <h2 className="text-lg font-semibold text-black">
                  Invite an author
                </h2>

                <p className="mt-1 text-sm leading-6 text-gray-500">
                  Pre-approve a writer by email. They will automatically
                  receive author access after signing up with the same
                  verified email address.
                </p>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();

                  const value = email.trim();

                  if (value) {
                    invite.mutate(value);
                  }
                }}
                className="space-y-4 p-5"
              >
                <Field
                  label="Author email"
                  htmlFor="invite-email"
                  help="Enter the exact email address the writer will use to sign up."
                >
                  <input
                    id="invite-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="writer@example.com"
                    className={cn(inputCls, whiteInput)}
                    data-testid="invite-email-input"
                  />
                </Field>

                <button
                  type="submit"
                  className={`${blackBtn} w-full`}
                  disabled={invite.isPending || !email.trim()}
                  data-testid="invite-submit-btn"
                >
                  <MailPlus className="size-4" />

                  {invite.isPending ? "Sending invitation..." : "Add author"}
                </button>

                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <p className="text-xs leading-5 text-gray-600">
                    <strong className="text-black">Important:</strong>{" "}
                    The invited writer must sign up at /sign-up and verify
                    the same email address.
                  </p>
                </div>
              </form>
            </section>

            {/* PRE-APPROVED INVITATIONS */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">

              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                <div>
                  <h3 className="font-semibold text-black">
                    Pre-approved emails
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Pending author invitations
                  </p>
                </div>

                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-black">
                  {invitationList.length}
                </span>
              </div>

              <div
                className="divide-y divide-gray-100"
                data-testid="invite-list"
              >
                {invites.isLoading && (
                  <div className="space-y-3 p-5">
                    <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
                    <div className="h-10 animate-pulse rounded-lg bg-gray-100" />
                  </div>
                )}

                {invites.isError && (
                  <div className="px-5 py-6 text-center">
                    <p className="text-sm text-gray-500">
                      Could not load invitations.
                    </p>

                    <button
                      type="button"
                      onClick={() => invites.refetch()}
                      className="mt-2 text-sm font-semibold text-black underline"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!invites.isLoading &&
                  !invites.isError &&
                  invitationList.map((item) => (
                    <div
                      key={item.email}
                      className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-gray-50"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-100">
                          <Mail className="size-4 text-gray-600" />
                        </div>

                        <p className="truncate text-sm font-medium text-black">
                          {item.email}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Remove invitation for ${item.email}?`
                            )
                          ) {
                            revoke.mutate(item.email);
                          }
                        }}
                        disabled={revoke.isPending}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        aria-label="Remove invite"
                        data-testid={`invite-remove-${item.email}`}
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ))}

                {!invites.isLoading &&
                  !invites.isError &&
                  invitationList.length === 0 && (
                    <div className="px-5 py-9 text-center">
                      <MailPlus className="mx-auto size-8 text-gray-300" />

                      <p className="mt-3 text-sm font-medium text-black">
                        No invitations yet
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Invited email addresses will appear here.
                      </p>
                    </div>
                  )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function OverviewCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-tight text-black">
            {value}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            {description}
          </p>
        </div>

        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-gray-100">
          <Icon className="size-5 text-black" />
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  return (
    <AdminOnly>
      <UsersInner />
    </AdminOnly>
  );
}