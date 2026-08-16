import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Edit, KeyRound, Plus, Save, Users, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersPage,
});

// Matches Supabase users table exactly
interface AdminUser {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role?: string;
  twofactorenabled?: boolean;
}

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY_FORM = { email: "", name: "", phone: "", role: "admin" };

function AdminUsersPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<AdminUser> & { id?: string } }>({
    open: false, item: { ...EMPTY_FORM },
  });
  const [addModal, setAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ ...EMPTY_FORM });

  const { data: users = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ["admin", "users"],
    queryFn: () => client.get("/api/users").then((r) => unwrap(r)),
  });

  const updateMutation = useMutation({
    mutationFn: (item: Partial<AdminUser> & { id: string }) => {
      const { id, ...body } = item;
      return client.patch(`/api/users/${id}`, body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setModal({ open: false, item: { ...EMPTY_FORM } });
    },
  });

  const createMutation = useMutation({
    mutationFn: (body: typeof EMPTY_FORM) =>
      client.post("/api/users/register", body).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setAddModal(false);
      setAddForm({ ...EMPTY_FORM });
    },
  });

  const f = modal.item;
  const set = (k: string, v: unknown) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage users, roles, and 2FA status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setAddForm({ ...EMPTY_FORM }); setAddModal(true); }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-2 text-sm font-bold text-white hover:bg-[#0095cc]"
          >
            <Plus className="h-4 w-4" /> Add User
          </button>
          <Link
            to="/admin/setup-2fa"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-muted"
          >
            <KeyRound className="h-4 w-4" /> Setup 2FA
          </Link>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : users.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="font-semibold text-foreground">No users found</p>
          <button
            onClick={() => { setAddForm({ ...EMPTY_FORM }); setAddModal(true); }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-2 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Add First User
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">2FA</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-border hover:bg-muted/40">
                    <td className="px-5 py-4 font-medium text-foreground">{user.name || "—"}</td>
                    <td className="px-5 py-4 text-muted-foreground">{user.email}</td>
                    <td className="px-5 py-4 text-muted-foreground">{user.phone || "—"}</td>
                    <td className="px-5 py-4">
                      <span className="rounded bg-muted px-2 py-1 text-xs font-semibold capitalize text-foreground">
                        {user.role || "user"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded px-2 py-1 text-xs font-semibold ${user.twofactorenabled ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {user.twofactorenabled ? "Enabled" : "Pending"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setModal({ open: true, item: { id: user.id, email: user.email, name: user.name || "", phone: user.phone || "", role: user.role || "user" } })}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-3 py-2 text-xs font-bold text-white hover:bg-[#0095cc]"
                      >
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Edit User</h2>
              <button onClick={() => setModal({ open: false, item: { ...EMPTY_FORM } })}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              {(["name", "phone"] as const).map((k) => (
                <div key={k}>
                  <label className="mb-1 block text-xs font-medium capitalize text-muted-foreground">{k}</label>
                  <input
                    value={(f[k] as string) || ""}
                    onChange={(e) => set(k, e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              ))}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Role</label>
                <select
                  value={(f.role as string) || "user"}
                  onChange={(e) => set("role", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="super_admin">super_admin</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setModal({ open: false, item: { ...EMPTY_FORM } })} className="rounded-lg border border-border px-4 py-2 text-sm">Cancel</button>
              <button
                onClick={() => updateMutation.mutate(f as AdminUser & { id: string })}
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {updateMutation.isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Add New User</h2>
              <button onClick={() => setAddModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                New user must complete 2FA setup before logging in.
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Email *</label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Name</label>
                <input
                  value={addForm.name}
                  onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Phone</label>
                <input
                  value={addForm.phone}
                  onChange={(e) => setAddForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  placeholder="+91..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Role</label>
                <select
                  value={addForm.role}
                  onChange={(e) => setAddForm((p) => ({ ...p, role: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="super_admin">super_admin</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setAddModal(false)} className="rounded-lg border border-border px-4 py-2 text-sm">Cancel</button>
              <button
                onClick={() => { if (addForm.email) createMutation.mutate(addForm); }}
                disabled={createMutation.isPending || !addForm.email}
                className="inline-flex items-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                {createMutation.isPending ? "Adding..." : "Add User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
