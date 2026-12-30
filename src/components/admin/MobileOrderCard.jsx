import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { zar } from "@/lib/catalog";

export default function MobileOrderCard({
  order,
  statuses,
  busy,
  onToggleDeposit,
  onStatus,
}) {
  const [open, setOpen] = useState(false);

  return (
    <article className="rounded-[16px] border border-sand bg-cream p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium text-chocolate">
            {order.customer_name}
          </p>
          <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.1em] text-chocolate/40">
            {order.order_ref} · {String(order.created_date || "").slice(0, 10)}
          </p>
        </div>
        <p className="shrink-0 text-[12.5px] text-chocolate">{zar(order.total)}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onToggleDeposit(order)}
          disabled={busy === order.id}
          className={
            order.deposit_paid
              ? "truncate rounded-full bg-[#EFE4CE] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[#8A5A1E]"
              : "truncate rounded-full bg-[#FBEBD2] px-2.5 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[#B4761F]"
          }
        >
          {order.deposit_paid
            ? `Paid ${zar(order.deposit_amount)}`
            : `Due ${zar(order.deposit_amount)}`}
        </button>
        <select
          value={order.status}
          onChange={(event) => onStatus(order, event.target.value)}
          className="w-full rounded-full border border-sand bg-white px-2.5 py-1.5 text-[11px] text-chocolate outline-none focus:border-terracotta"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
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
        <div className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-chocolate/70">
          <p>
            {order.fulfilment} · {order.requested_date || "no date"}
          </p>
          <p>{order.customer_phone}</p>
          <p className="break-words">{order.customer_email || "—"}</p>
          {order.fulfilment === "Delivery" && (
            <p className="break-words">
              Address: {order.delivery_address || "—"}
            </p>
          )}
          <p>Balance due: {zar(order.balance_due)}</p>
          {order.promotion_code && (
            <p>
              Promo: {order.promotion_code} (−{zar(order.discount)})
            </p>
          )}
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-chocolate/40">
              Items
            </p>
            <ul className="mt-1 space-y-1">
              {(order.items || []).map((item, index) => (
                <li key={`${order.id}-${index}`}>
                  {item.quantity} × {item.flavor ? `${item.flavor} ` : ""}
                  {item.name} {item.variant} — {zar(item.line_total)}
                </li>
              ))}
            </ul>
          </div>
          {order.notes && <p className="break-words">Notes: {order.notes}</p>}
        </div>
      )}
    </article>
  );
}