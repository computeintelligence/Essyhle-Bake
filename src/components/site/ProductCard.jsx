import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { zar } from "@/lib/catalog";

export default function ProductCard({ product }) {
  return (
    <Link
      to="/menu"
      className="group relative block overflow-hidden rounded-[22px] bg-chocolate/5"
    >
      <div className="relative h-[290px] w-full sm:h-[330px]">
        <Image
          src={product.image}
          alt={product.name}
          className="h-full w-full transition duration-700 group-hover:scale-[1.04]"
          fittingType="fill"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B1109]/90 via-[#1B1109]/15 to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
        <h3 className="font-display text-[26px] leading-tight">{product.name}</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-cream/75">
          {product.blurb}
        </p>
        <p className="mt-3 text-[10.5px] uppercase tracking-[0.22em] text-gold">
          From {zar(product.from)}
        </p>
      </div>
    </Link>
  );
}