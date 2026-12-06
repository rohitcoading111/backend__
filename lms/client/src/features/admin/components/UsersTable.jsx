import {
  Search,
  Building2,
  Mail,
  ShieldCheck,
  ShieldAlert,
  Ban,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import useUsersTable from "../hooks/useUsersTable.js";

const UsersTable = ({ users = [], onAdminSuspended }) => {
  const {
    search,
    setSearch,
    filteredUsers,
    suspendingUserId,
    suspendError,
    handleSuspend,
    handleUnsuspend, // Add this
    unsuspendError,
    unsuspendingUserId,
  } = useUsersTable(users, onAdminSuspended);

  return (
    <div>
      {/* Header and Search */}
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            All Administrators
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Search and manage organization accounts.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search admin or organization..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>
      </div>

      {/* Suspend Error */}
      {suspendError && (
        <div className="mx-5 mt-5 rounded-xl border border-red-100 bg-red-50 p-4 sm:mx-7">
          <p className="text-sm text-red-700">{suspendError}</p>
        </div>
      )}

      {/* Empty State */}
      {filteredUsers.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
          <Building2 size={30} className="text-slate-400" />

          <h3 className="mt-4 text-base font-semibold text-slate-800">
            {search ? "No matching administrators" : "No administrators yet"}
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            {search
              ? "Try another name, email or organization."
              : "Approved organization administrators will appear here."}
          </p>
        </div>
      ) : (
        /* Users Table */
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-7 py-4 text-xs font-bold uppercase text-slate-500">
                  Administrator
                </th>

                <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                  Contact
                </th>

                <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                  Organization
                </th>

                <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                  Verification
                </th>

                <th className="px-5 py-4 text-xs font-bold uppercase text-slate-500">
                  Status
                </th>

                <th className="px-7 py-4 text-xs font-bold uppercase text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => {
                const organization =
                  typeof user.organizationId === "object"
                    ? user.organizationId
                    : null;

                const hasOrganization = Boolean(user.organizationId);

                const isSuspended =
                  user.adminStatus === "SUSPENDED" ||
                  organization?.status === "SUSPENDED";

                const needsSetup = !hasOrganization;

                const isUpdating = suspendingUserId === user._id;

                const initials =
                  user.name
                    ?.trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase() ||
                  user.email?.[0]?.toUpperCase() ||
                  "A";

                return (
                  <tr key={user._id || user.id} className="hover:bg-slate-50">
                    {/* Administrator */}
                    <td className="px-7 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
                          {initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {user.name || "Admin name unavailable"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Organization Admin
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={14} />

                        {user.email || user.mobile || "Not available"}
                      </div>
                    </td>

                    {/* Organization */}
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2">
                        <Building2 size={18} className="text-slate-500" />

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {organization?.name ||
                              (hasOrganization
                                ? "Organization details unavailable"
                                : "Not linked")}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {organization?.organizationType || "Organization"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Verification */}
                    <td className="px-5 py-5">
                      {user.isVerified ? (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <ShieldCheck size={15} />
                          Verified
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
                          <AlertCircle size={15} />
                          Not verified
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-5">
                      {isSuspended ? (
                        <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                          Suspended
                        </span>
                      ) : needsSetup ? (
                        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                          Setup Required
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          Active
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-7 py-5">
                      <button
                        type="button"
                        disabled={
                          needsSetup ||
                          Boolean(suspendingUserId) ||
                          Boolean(unsuspendingUserId)
                        }
                        title={
                          needsSetup
                            ? "Link an organization before managing its status"
                            : ""
                        }
                        onClick={() =>
                          isSuspended
                            ? handleUnsuspend(user)
                            : handleSuspend(user)
                        }
                        className={`flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                          isSuspended
                            ? "border-green-200 bg-white text-green-600 hover:bg-green-50"
                            : "border-red-200 bg-white text-red-600 hover:bg-red-50"
                        }`}
                      >
                        {suspendingUserId === user._id ? (
                          <>
                            <LoaderCircle size={14} className="animate-spin" />
                            Suspending
                          </>
                        ) : unsuspendingUserId === user._id ? (
                          <>
                            <LoaderCircle size={14} className="animate-spin" />
                            Unsuspending
                          </>
                        ) : isSuspended ? (
                          <>
                            <ShieldCheck size={14} />
                            Unsuspend
                          </>
                        ) : needsSetup ? (
                          <>
                            <AlertCircle size={14} />
                            Link Organization
                          </>
                        ) : (
                          <>
                            <Ban size={14} />
                            Suspend
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      {filteredUsers.length > 0 && (
        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-xs text-slate-400 sm:flex-row sm:px-7">
          <p>
            Showing{" "}
            <strong className="text-slate-600">{filteredUsers.length}</strong>{" "}
            of <strong className="text-slate-600">{users.length}</strong>{" "}
            administrators
          </p>

          <p>Organization management</p>
        </div>
      )}
    </div>
  );
};

export default UsersTable;
