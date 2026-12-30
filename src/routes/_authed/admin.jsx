import { createFileRoute, Outlet } from "@tanstack/react-router";
import AdminShell from "@/components/admin/AdminShell";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isLoadingAuth, logout } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F3E7D6] text-[13px] text-chocolate/50">
        Loading the kitchen…
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F3E7D6] px-4">
        <div className="max-w-[420px] rounded-[24px] bg-cream p-7 text-center">
          <h1 className="font-display text-[28px] leading-tight text-chocolate">
            This portal is for the owner
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-chocolate/60">
            Your account is signed in but doesn't have owner access. Ask the
            bakery owner to make you an admin, or sign in with the owner account.
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-5 rounded-full bg-terracotta px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-cream"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AdminShell user={user}>
      <Outlet />
    </AdminShell>
  );
}