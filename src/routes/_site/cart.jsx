import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import CartItems from "@/components/order/CartItems";
import CheckoutForm from "@/components/order/CheckoutForm";
import OrderSummary from "@/components/order/OrderSummary";
import { getCatalog, createOrder } from "@/lib/server-fns";
import {
  clearCart,
  removeFromCart,
  setCartQuantity,
  useCart,
} from "@/lib/cart";

export const Route = createFileRoute("/_site/cart")({
  loader: async () => await getCatalog(),
  head: () => ({
    meta: [
      { title: "Your cart — Essyhle Bake" },
      {
        name: "description",
        content:
          "Review your bakery cart, choose pickup or delivery, and secure the bake with a 50% deposit.",
      },
    ],
  }),
  component: CartPage,
});

const round2 = (value) => Math.round(value * 100) / 100;

const EMPTY_FORM = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  fulfilment: "Pickup",
  delivery_address: "",
  requested_date: "",
  notes: "",
};

function CartPage() {
  const { products, promotions } = Route.useLoaderData();
  const cart = useCart();
  const navigate = useNavigate();
  const submitOrder = useServerFn(createOrder);

  const [form, setForm] = useState(EMPTY_FORM);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [minDate, setMinDate] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setMinDate(tomorrow.toISOString().slice(0, 10));
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const lines = useMemo(
    () =>
      products
        .map((product) => ({ product, quantity: Number(cart[product.id]) || 0 }))
        .filter((line) => line.quantity > 0),
    [products, cart],
  );

  const totals = useMemo(() => {
    const subtotal = round2(
      lines.reduce(
        (sum, line) => sum + line.product.price * line.quantity,
        0,
      ),
    );
    const trimmed = code.trim().toUpperCase();
    const promotion = promotions.find(
      (promo) =>
        trimmed &&
        promo.code &&
        promo.code.toUpperCase() === trimmed &&
        (!promo.min_subtotal || subtotal >= promo.min_subtotal),
    );
    let discount = 0;
    if (promotion) {
      discount =
        promotion.discount_type === "Percentage"
          ? round2((subtotal * promotion.discount_value) / 100)
          : Math.min(promotion.discount_value, subtotal);
    }
    const total = Math.max(0, round2(subtotal - discount));
    return {
      subtotal,
      discount,
      total,
      deposit: round2(total * 0.5),
      balance: round2(total - total * 0.5),
      promoLabel: promotion?.title,
    };
  }, [lines, code, promotions]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (lines.length === 0) {
      setError("Add at least one item to your cart.");
      return;
    }
    if (form.customer_name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (form.customer_phone.trim().length < 6) {
      setError("Please enter a phone number we can reach you on.");
      return;
    }
    if (!form.customer_email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.fulfilment === "Delivery" && form.delivery_address.trim().length < 5) {
      setError("Please add a delivery address.");
      return;
    }
    if (!form.requested_date) {
      setError("Choose a collection or delivery date.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitOrder({
        data: {
          ...form,
          promotion_code: code.trim() || null,
          items: lines.map((line) => ({
            product_id: line.product.id,
            quantity: line.quantity,
          })),
        },
      });
      clearCart();
      navigate({
        to: "/order-confirmed",
        search: {
          ref: result.order_ref,
          name: form.customer_name,
          total: String(result.total),
          deposit: String(result.deposit_amount),
          balance: String(result.balance_due),
          fulfilment: result.fulfilment,
          date: result.requested_date,
        },
      });
    } catch (err) {
      setError(
        err?.message ||
          "We couldn't save your order. Please check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted && lines.length === 0) {
    return (
      <div className="px-7 pb-20 pt-28 sm:px-10 sm:pt-32">
        <p className="eb-eyebrow">Your cart</p>
        <p className="mt-3 text-[13.5px] text-chocolate/50">Loading your cart…</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="px-7 pb-20 pt-28 sm:px-10 sm:pt-32">
        <p className="eb-eyebrow">Your cart</p>
        <h1 className="mt-3 max-w-[22ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[50px]">
          Nothing in the box yet.
        </h1>
        <p className="mt-4 max-w-[48ch] text-[13.5px] leading-[1.8] text-chocolate/60">
          Pick your scones, biscuits, muffins or loaves from the menu and they
          will land here, ready to secure with a 50% deposit.
        </p>
        <Link
          to="/menu"
          className="mt-7 inline-flex rounded-full bg-terracotta px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <p className="eb-eyebrow">Your cart</p>
      <h1 className="mt-3 max-w-[24ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[50px]">
        Check your box of bliss.
      </h1>
      <p className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.8] text-chocolate/60">
        Everything is baked to order. Tell us when you need it, and secure the
        bake with a 50% deposit.
      </p>

      <form onSubmit={handleSubmit} className="mt-9 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <CartItems
            lines={lines}
            onQuantity={setCartQuantity}
            onRemove={removeFromCart}
          />

          <Link
            to="/menu"
            className="mt-4 inline-block text-[10.5px] uppercase tracking-[0.16em] text-terracotta"
          >
            Add more from the menu
          </Link>

          <div className="mt-9">
            <h2 className="font-display text-[24px] leading-none text-chocolate">
              Your details
            </h2>
            <div className="mt-4">
              <CheckoutForm form={form} setField={setField} minDate={minDate} />
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <OrderSummary
            subtotal={totals.subtotal}
            discount={totals.discount}
            total={totals.total}
            deposit={totals.deposit}
            balance={totals.balance}
            promoLabel={totals.promoLabel}
          />

          <div className="mt-4">
            <label className="eb-label" htmlFor="promo">
              Promo code
            </label>
            <input
              id="promo"
              className="eb-field uppercase"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="WEEKEND10"
            />
            {code.trim() && totals.discount === 0 && (
              <p className="mt-2 text-[11.5px] text-chocolate/45">
                That code isn't active for this order.
              </p>
            )}
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-destructive/10 px-3 py-2.5 text-[12.5px] text-destructive">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 w-full rounded-full bg-terracotta px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f] disabled:opacity-60"
          >
            {submitting
              ? "Saving your order…"
              : `Place order · ${totals.deposit > 0 ? `R${totals.deposit.toLocaleString("en-ZA")} deposit` : "50% deposit"}`}
          </button>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-chocolate/40">
            Deposits are confirmed by the kitchen before baking begins.
          </p>
        </div>
      </form>
    </div>
  );
}