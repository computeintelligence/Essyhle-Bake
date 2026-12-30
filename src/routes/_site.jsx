import { createFileRoute, Outlet } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteRail from "@/components/site/SiteRail";
import PageTransition from "@/components/PageTransition";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <SiteHeader />
      <div className="mx-auto w-full max-w-[1440px] flex-1">
        <PageTransition reveal>
          <Outlet />
        </PageTransition>
      </div>
      <SiteRail />
    </div>
  );
}