import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/site/Hero";
import TasteSection from "@/components/site/TasteSection";
import PromotionsTeaser from "@/components/site/PromotionsTeaser";
import StorySection from "@/components/site/StorySection";
import TestimonialsSection from "@/components/site/TestimonialsSection";
import BlogTeaser from "@/components/site/BlogTeaser";
import MeetReachSection from "@/components/site/MeetReachSection";
import NewsletterSection from "@/components/site/NewsletterSection";
import OrderCtaSection from "@/components/site/OrderCtaSection";
import { getCatalog } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  loader: async () => await getCatalog(),
  head: () => ({
    meta: [
      { title: "Essyhle Bake — Bliss in every bite" },
      {
        name: "description",
        content:
          "Premium scones, biscuits, muffins and loaves baked fresh to order. Place your order with a 50% deposit and collect or have it delivered.",
      },
      { property: "og:title", content: "Essyhle Bake — Bliss in every bite" },
      {
        property: "og:description",
        content:
          "Premium scones, biscuits, muffins and loaves baked fresh to order.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { promotions, posts } = Route.useLoaderData();

  return (
    <>
      <Hero />
      <TasteSection />
      <PromotionsTeaser promotions={promotions} />
      <StorySection />
      <TestimonialsSection />
      <BlogTeaser posts={posts} />
      <MeetReachSection />
      <NewsletterSection />
      <OrderCtaSection />
    </>
  );
}