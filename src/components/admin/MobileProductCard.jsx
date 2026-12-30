import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { zar } from "@/lib/catalog";

export default function MobileProductCard({
  product,
  draft,
  changed,
  saving,
  setDraft,
  onSave,
  onEditDetails,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const lowStock =
    Number(draft.stock_quantity) <= Number(product.reorder_threshold ?? 0);

  return (
    <article className="rounded-[16px] border border-sand bg-cream p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-chocolate">
            {product.flavor ? `${product.flavor} · ` : ""}
            {product.name} {product.variant}
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-chocolate/40">
            {product.category}
          </p>
        </div>
        <span
          className={
            draft.available
              ? "shrink-0 rounded-full bg-[#EFE4CE] px-2.5 py-1 text-[9.5px] uppercase tracking-[0.08em] text-[#8A5A1E]"
              : "shrink-0 rounded-full bg-chocolate/8 px-2.5 py-1 text-[9.5px] uppercase tracking-[0.08em] text-chocolate/45"
          }
        >
          {draft.available ? "Live" : "Hidden"}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[9.5px] uppercase tracking-[0.12em] text-chocolate/45">
            Price (R)
          </span>
          <input
            type="number"
            value={draft.price}
            onChange={(event) => setDraft(product, "price", event.target.value)}
            className="mt-1 w-full rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
          />
        </label>
        <label className="block">
          <span className="text-[9.5px] uppercase tracking-[0.12em] text-chocolate/45">
            Stock
          </span>
          <input
            type="number"
            value={draft.stock_quantity}
            onChange={(event) =>
              setDraft(product, "stock_quantity", event.target.value)
            }
            className={
              lowStock
                ? "mt-1 w-full rounded-lg border border-terracotta/60 bg-terracotta/5 px-2 py-1.5 text-[12px] outline-none"
                : "mt-1 w-full rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
            }
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="mt-3 flex w-full items-center justify-between border-t border-sand pt-2.5 text-[10px] uppercase tracking-[0.12em] text-terracotta"
      >
        {open ? "Less" : "More"}
        <ChevronDown
          className={
            open ? "h-3.5 w-3.5 rotate-180 transition" : "h-3.5 w-3.5 transition"
          }
        />
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="text-[9.5px] uppercase tracking-[0.12em] text-chocolate/45">
              Cost per unit (R)
            </span>
            <input
              type="number"
              value={draft.cost_price}
              onChange={(event) =>
                setDraft(product, "cost_price", event.target.value)
              }
              className="mt-1 w-full rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
            />
          </label>
          <div className="flex items-center justify-between gap-2 text-[11px] text-chocolate/55">
            <span>Reorder at {product.reorder_threshold ?? 0}</span>
            <span>Live price {zar(product.price)}</span>
          </div>
          <button
            type="button"
            onClick={() => setDraft(product, "available", !draft.available)}
            className="w-full rounded-full border border-sand py-1.5 text-[10px] uppercase tracking-[0.1em] text-chocolate/60"
          >
            {draft.available ? "Hide from site" : "Show on site"}
          </button>
          <button
            type="button"
            onClick={onEditDetails}
            className="w-full rounded-full border border-sand py-1.5 text-[10px] uppercase tracking-[0.1em] text-terracotta"
          >
            Photo & description
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="w-full rounded-full border border-destructive/30 py-1.5 text-[10px] uppercase tracking-[0.1em] text-destructive/80"
          >
            Delete product
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={!changed || saving}
        onClick={onSave}
        className="mt-3 w-full rounded-full bg-terracotta py-2 text-[10.5px] uppercase tracking-[0.12em] text-cream transition hover:bg-[#c2693f] disabled:opacity-30"
      >
        {saving ? "Saving" : "Save changes"}
      </button>
    </article>
  );
}