import { createFileRoute, Link } from "@tanstack/react-router";
import { getCatalog } from "@/lib/server-fns";
import { zar } from "@/lib/catalog";

export const Route = createFileRoute("/_site/promotions")({
  loader: async () => await getCatalog(),
  head: () => ({
    meta: [
      { title: "Promotions — Essyhle Bake" },
      {
        name: "description",
        content: "Current bakery offers and promo codes from Essyhle Bake.",
      },
    ],
  }),
  component: PromotionsPage,
});

function PromotionsPage() {
  const { promotions } = Route.useLoaderData();

  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <p className="eb-eyebrow">On the counter</p>
      <h1 className="mt-3 max-w-[24ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[52px]">
        Little indulgences, better priced.
      </h1>
      <p className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.8] text-chocolate/60">
        Apply any of these codes at checkout. Offers are managed by the kitchen
        and end when the batch does.
      </p>

      {promotions.length === 0 ? (
        <div className="mt-10 rounded-[24px] border border-dashed border-sand p-10 text-center">
          <p className="font-display text-[24px] text-chocolate">
            No promotions running right now.
          </p>
          <p className="mt-2 text-[13px] text-chocolate/55">
            Join the list on your next order and you'll hear first.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {promotions.map((promo) => (
            <article
              key={promo.id}
              className="rounded-[24px] border border-gold/35 bg-[#FBF3E4] p-6"
            >
              <p className="font-display text-[26px] leading-tight text-chocolate">
                {promo.title}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-chocolate/60">
                {promo.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-terracotta px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] text-cream">
                  {promo.discount_type === "Percentage"
                    ? `${promo.discount_value}% off`
                    : `${zar(promo.discount_value)} off`}
                </span>
                {promo.code && (
                  <span className="rounded-full border border-chocolate/20 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] text-chocolate/70">
                    Code {promo.code}
                  </span>
                )}
                {promo.min_subtotal > 0 && (
                  <span className="text-[11px] text-chocolate/45">
                    Min order {zar(promo.min_subtotal)}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Link
        to="/menu"
        className="mt-10 inline-flex rounded-full bg-terracotta px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
      >
        Start your order
      </Link>
    </div>
  );
}