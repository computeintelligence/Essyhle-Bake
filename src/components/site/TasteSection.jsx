import { Link } from "@tanstack/react-router";
import ProductCard from "@/components/site/ProductCard";
import { CATEGORIES } from "@/lib/catalog";

const FEATURED = ["scones", "muffins", "loaves"];

export default function TasteSection() {
  const featured = CATEGORIES.filter((c) => FEATURED.includes(c.id));

  return (
    <section className="px-7 py-14 sm:px-10 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="font-display text-[36px] leading-none tracking-[-0.01em] text-chocolate sm:text-[44px]">
            A Taste of Essyhle
          </h2>
          <p className="mt-3 max-w-[42ch] text-[13.5px] leading-relaxed text-chocolate/55">
            Crafted in small batches. Always fresh. Always unforgettable.
          </p>
        </div>
        <Link
          to="/menu"
          className="rounded-full border border-sand px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-chocolate/65 transition hover:border-gold hover:text-chocolate"
        >
          View full menu
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}