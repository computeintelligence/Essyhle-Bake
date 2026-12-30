import { Minus, Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { zar } from "@/lib/catalog";

const round2 = (value) => Math.round(value * 100) / 100;

export default function CartItems({ lines, onQuantity, onRemove }) {
  return (
    <ul className="divide-y divide-sand">
      {lines.map(({ product, quantity }) => (
        <li key={product.id} className="flex items-center gap-3 py-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[12px] bg-[#F6EBDC]">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                className="h-14 w-14"
                fittingType="fill"
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-medium text-chocolate">
              {product.flavor ? `${product.flavor} · ` : ""}
              {product.variant}
            </p>
            <p className="text-[11px] text-chocolate/45">
              {zar(product.price)} each
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onQuantity(product.id, quantity - 1)}
              aria-label="Decrease quantity"
              className="grid h-7 w-7 place-items-center rounded-full border border-sand text-chocolate/60 transition hover:border-gold"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center text-[12.5px] text-chocolate">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantity(product.id, quantity + 1)}
              aria-label="Increase quantity"
              className="grid h-7 w-7 place-items-center rounded-full border border-sand text-chocolate/60 transition hover:border-gold"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-display text-[16px] text-chocolate">
              {zar(round2(product.price * quantity))}
            </p>
            <button
              type="button"
              onClick={() => onRemove(product.id)}
              className="mt-1 text-[10px] uppercase tracking-[0.12em] text-chocolate/35 transition hover:text-destructive"
            >
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}