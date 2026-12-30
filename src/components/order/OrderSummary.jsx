import { zar } from "@/lib/catalog";

export default function OrderSummary({ subtotal, discount, total, deposit, balance, promoLabel }) {
  return (
    <div className="rounded-[22px] bg-[#F6EBDC] p-5">
      <p className="text-[10.5px] uppercase tracking-[0.2em] text-chocolate/45">
        Order summary
      </p>
      <dl className="mt-4 space-y-2.5 text-[13px]">
        <div className="flex justify-between text-chocolate/70">
          <dt>Subtotal</dt>
          <dd>{zar(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-terracotta">
            <dt>{promoLabel || "Promotion"}</dt>
            <dd>−{zar(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-chocolate/10 pt-2.5 text-[15px] font-medium text-chocolate">
          <dt>Total</dt>
          <dd>{zar(total)}</dd>
        </div>
      </dl>

      <div className="mt-5 rounded-[16px] bg-white/70 p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-[10.5px] uppercase tracking-[0.16em] text-terracotta">
            50% deposit today
          </p>
          <p className="font-display text-[24px] leading-none text-chocolate">
            {zar(deposit)}
          </p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-chocolate/10">
          <div className="h-full w-1/2 rounded-full bg-terracotta" />
        </div>
        <p className="mt-3 text-[11.5px] text-chocolate/55">
          Balance of {zar(balance)} on collection or delivery.
        </p>
      </div>
    </div>
  );
}