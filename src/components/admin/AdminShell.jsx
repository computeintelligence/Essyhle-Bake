import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopBar from "@/components/admin/AdminTopBar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import PageTransition from "@/components/PageTransition";
import { useAuth } from "@/lib/AuthContext";

export default function AdminShell({ user, children }) {
  const { logout } = useAuth();

  return (
    <div className="relative min-h-screen bg-[#F3E7D6]">
      <div className="relative">
        <AdminSidebar user={user} onSignOut={() => logout()} />
        <AdminTopBar onSignOut={() => logout()} />

        <div className="lg:pl-[268px]">
          <div className="mx-auto w-full max-w-[1280px] px-3 pb-28 pt-[82px] sm:px-6 lg:px-8 lg:pb-10 lg:pt-7">
            <main className="min-w-0 rounded-[24px] border border-white/45 bg-cream/85 p-4 shadow-[0_30px_80px_-45px_rgba(28,16,8,0.8)] backdrop-blur-2xl sm:p-6 lg:rounded-[22px] lg:border-transparent lg:bg-cream lg:p-7 lg:shadow-[0_30px_70px_-50px_rgba(42,26,15,0.55)] lg:backdrop-blur-none">
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
        </div>

        <AdminMobileNav />
      </div>
    </div>
  );
}