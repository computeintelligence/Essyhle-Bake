import { Link } from "@tanstack/react-router";
import { zar } from "@/lib/catalog";

export default function PromotionsTeaser({ promotions }) {
  const list = promotions?.length ? promotions : [];

  return (
    <section className="px-7 pb-14 sm:px-10 sm:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eb-eyebrow">On the counter</p>
          <h2 className="mt-3 font-display text-[32px] leading-none text-chocolate sm:text-[38px]">
            This Season's Offerings
          </h2>
        </div>
        <Link
          to="/promotions"
          className="rounded-full border border-sand px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-chocolate/65 transition hover:border-gold hover:text-chocolate"
        >
          All promotions
        </Link>
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-[22px] border border-dashed border-sand px-5 py-6 text-[13px] text-chocolate/50">
          No promotions are running right now — new offers are added by the
          kitchen every few weeks.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {list.slice(0, 2).map((promo) => (
            <article
              key={promo.id}
              className="rounded-[22px] border border-gold/35 bg-[#FBF3E4] p-5"
            >
              <p className="font-display text-[24px] leading-tight text-chocolate">
                {promo.title}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-chocolate/60">
                {promo.description}
              </p>
              <p className="mt-4 text-[10.5px] uppercase tracking-[0.2em] text-terracotta">
                {promo.discount_type === "Percentage"
                  ? `${promo.discount_value}% off`
                  : `${zar(promo.discount_value)} off`}
                {promo.code ? ` · ${promo.code}` : ""}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}