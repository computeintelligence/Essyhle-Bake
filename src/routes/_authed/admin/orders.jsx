import { Fragment, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import { zar } from "@/lib/catalog";
import { toList } from "@/lib/admin-utils";
import MobileOrderCard from "@/components/admin/MobileOrderCard";

const STATUSES = ["New", "Confirmed", "Baking", "Ready", "Completed", "Cancelled"];

export const Route = createFileRoute("/_authed/admin/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    let active = true;
    backend.entities.Order.list({ sort: "-created_date", limit: 200 })
      .then((result) => {
        if (!active) return;
        setOrders(toList(result));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const patchOrder = async (order, patch) => {
    setBusy(order.id);
    try {
      await backend.entities.Order.update(order.id, patch);
      setOrders((prev) =>
        prev.map((row) => (row.id === order.id ? { ...row, ...patch } : row)),
      );
    } finally {
      setBusy(null);
    }
  };

  const toggleDeposit = (order) => {
    const next = !order.deposit_paid;
    patchOrder(order, {
      deposit_paid: next,
      payment_status: next
        ? Number(order.balance_due) > 0
          ? "Deposit paid"
          : "Paid in full"
        : "Awaiting deposit",
    });
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;
      const matchesTerm =
        !term ||
        [order.order_ref, order.customer_name, order.customer_phone, order.customer_email]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      return matchesStatus && matchesTerm;
    });
  }, [orders, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-chocolate">
            Orders
          </h1>
          <p className="mt-2 text-[12px] text-chocolate/50">
            Everything placed on the website, newest first.
          </p>
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, phone or reference"
          className="eb-field max-w-[260px]"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {["All", ...STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={
              statusFilter === status
                ? "rounded-full bg-terracotta px-3.5 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-cream"
                : "rounded-full border border-sand px-3.5 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-chocolate/55 hover:border-gold"
            }
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-[13px] text-chocolate/50">Loading orders…</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-sand px-4 py-10 text-center text-[12.5px] text-chocolate/45">
          No orders match this view.
        </p>
      ) : (
        <div className="rounded-[18px] border border-sand lg:overflow-x-auto">
          <div className="space-y-2.5 p-2.5 lg:hidden">
            {filtered.map((order) => (
              <MobileOrderCard
                key={order.id}
                order={order}
                statuses={STATUSES}
                busy={busy}
                onToggleDeposit={toggleDeposit}
                onStatus={(row, status) => patchOrder(row, { status })}
              />
            ))}
          </div>
          <table className="hidden w-full min-w-[860px] text-left lg:table">
            <thead>
              <tr className="border-b border-sand bg-[#FBF5EA] text-[10px] uppercase tracking-[0.14em] text-chocolate/45">
                <th className="px-4 py-2.5 font-medium">Reference</th>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                <th className="px-4 py-2.5 font-medium">Handover</th>
                <th className="px-4 py-2.5 font-medium">Total</th>
                <th className="px-4 py-2.5 font-medium">Deposit</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <Fragment key={order.id}>
                  <tr className="border-b border-sand/70 align-top">
                    <td className="px-4 py-3">
                      <p className="text-[12.5px] font-medium text-chocolate">
                        {order.order_ref}
                      </p>
                      <p className="text-[10.5px] text-chocolate/40">
                        {String(order.created_date || "").slice(0, 10)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[12.5px] text-chocolate">
                        {order.customer_name}
                      </p>
                      <p className="text-[10.5px] text-chocolate/45">
                        {order.customer_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-chocolate/70">
                      <p>{order.fulfilment}</p>
                      <p className="text-[10.5px] text-chocolate/40">
                        {order.requested_date || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-chocolate">
                      {zar(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleDeposit(order)}
                        disabled={busy === order.id}
                        className={
                          order.deposit_paid
                            ? "rounded-full bg-[#EFE4CE] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[#8A5A1E]"
                            : "rounded-full bg-[#FBEBD2] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[#B4761F]"
                        }
                      >
                        {order.deposit_paid
                          ? `Paid ${zar(order.deposit_amount)}`
                          : `Due ${zar(order.deposit_amount)}`}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          patchOrder(order, { status: e.target.value })
                        }
                        className="rounded-lg border border-sand bg-white px-2 py-1.5 text-[11.5px] text-chocolate outline-none focus:border-terracotta"
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded(expanded === order.id ? null : order.id)
                        }
                        className="text-[10.5px] uppercase tracking-[0.12em] text-terracotta"
                      >
                        {expanded === order.id ? "Hide" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {expanded === order.id && (
                    <tr key={`${order.id}-details`} className="border-b border-sand/70 bg-[#FBF5EA]">
                      <td colSpan={7} className="px-4 py-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.14em] text-chocolate/40">
                              Items
                            </p>
                            <ul className="mt-2 space-y-1 text-[12px] text-chocolate/75">
                              {(order.items || []).map((item, index) => (
                                <li key={`${order.id}-${index}`}>
                                  {item.quantity} × {item.flavor ? `${item.flavor} ` : ""}
                                  {item.name} {item.variant} — {zar(item.line_total)}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-1 text-[12px] text-chocolate/70">
                            <p>
                              <span className="text-chocolate/40">Email: </span>
                              {order.customer_email || "—"}
                            </p>
                            {order.fulfilment === "Delivery" && (
                              <p>
                                <span className="text-chocolate/40">Address: </span>
                                {order.delivery_address || "—"}
                              </p>
                            )}
                            <p>
                              <span className="text-chocolate/40">Balance: </span>
                              {zar(order.balance_due)}
                            </p>
                            {order.promotion_code && (
                              <p>
                                <span className="text-chocolate/40">Promo: </span>
                                {order.promotion_code} (−{zar(order.discount)})
                              </p>
                            )}
                            {order.notes && (
                              <p>
                                <span className="text-chocolate/40">Notes: </span>
                                {order.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}