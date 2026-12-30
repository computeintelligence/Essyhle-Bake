import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { zar } from "@/lib/catalog";

export const Route = createFileRoute("/_site/order-confirmed")({
  validateSearch: (search) => ({
    ref: typeof search.ref === "string" ? search.ref : "",
    name: typeof search.name === "string" ? search.name : "",
    total: typeof search.total === "string" ? search.total : "",
    deposit: typeof search.deposit === "string" ? search.deposit : "",
    balance: typeof search.balance === "string" ? search.balance : "",
    fulfilment: typeof search.fulfilment === "string" ? search.fulfilment : "",
    date: typeof search.date === "string" ? search.date : "",
  }),
  head: () => ({
    meta: [
      { title: "Order received — Essyhle Bake" },
      { name: "description", content: "Your Essyhle Bake order has been received." },
    ],
  }),
  component: OrderConfirmedPage,
});

function OrderConfirmedPage() {
  const { ref, name, total, deposit, balance, fulfilment, date } =
    Route.useSearch();

  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <div className="mx-auto max-w-[560px]">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-terracotta/12 text-terracotta">
          <Check className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-display text-[40px] leading-[1.05] text-chocolate">
          Thank you{name ? `, ${name.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-3 text-[13.5px] leading-[1.8] text-chocolate/60">
          Your order is with the kitchen. Reference{" "}
          <span className="font-medium text-chocolate">{ref || "—"}</span>.
        </p>

        <div className="mt-7 rounded-[22px] border border-sand p-5">
          <dl className="space-y-2.5 text-[13px]">
            <div className="flex justify-between text-chocolate/70">
              <dt>Order total</dt>
              <dd>{zar(total)}</dd>
            </div>
            <div className="flex justify-between font-medium text-chocolate">
              <dt>50% deposit due</dt>
              <dd>{zar(deposit)}</dd>
            </div>
            <div className="flex justify-between text-chocolate/70">
              <dt>Balance on {fulfilment === "Delivery" ? "delivery" : "collection"}</dt>
              <dd>{zar(balance)}</dd>
            </div>
            {date && (
              <div className="flex justify-between text-chocolate/70">
                <dt>{fulfilment === "Delivery" ? "Delivery date" : "Collection date"}</dt>
                <dd>{date}</dd>
              </div>
            )}
            {fulfilment && (
              <div className="flex justify-between text-chocolate/70">
                <dt>Handover</dt>
                <dd>{fulfilment}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="mt-5 rounded-[22px] bg-[#F6EBDC] p-5">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-terracotta">
            Next step — your deposit
          </p>
          <p className="mt-2 text-[13px] leading-[1.8] text-chocolate/70">
            Online deposit payment is being set up. The kitchen will contact you
            on the number you gave us to collect the {zar(deposit)} deposit and
            confirm your slot. Baking starts once the deposit is in.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/menu"
            className="rounded-full border border-sand px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-chocolate/65 transition hover:border-gold hover:text-chocolate"
          >
            Back to the menu
          </Link>
          <Link
            to="/"
            className="rounded-full bg-terracotta px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-cream transition hover:bg-[#c2693f]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}