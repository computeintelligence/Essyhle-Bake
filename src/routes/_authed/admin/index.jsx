import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import StatCard from "@/components/admin/StatCard";
import { zar } from "@/lib/catalog";
import { currentMonth, isLive, monthOf, sumBy, toList } from "@/lib/admin-utils";

export const Route = createFileRoute("/_authed/admin/")({
  component: DashboardPage,
});

function DashboardPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      backend.entities.Order.list({ sort: "-created_date", limit: 200 }),
      backend.entities.Product.list({ sort: "sort_order", limit: 200 }),
      backend.entities.Expense.list({ sort: "-date", limit: 200 }),
    ])
      .then(([orderResult, productResult, expenseResult]) => {
        if (!active) return;
        setOrders(toList(orderResult));
        setProducts(toList(productResult));
        setExpenses(toList(expenseResult));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const month = currentMonth();
    const live = orders.filter(isLive);
    const monthOrders = live.filter((o) => monthOf(o.created_date) === month);
    const revenue = sumBy(monthOrders, "total");
    const cogs = sumBy(monthOrders, "cost_total");
    const monthExpenses = sumBy(
      expenses.filter((e) => monthOf(e.date) === month),
      "amount",
    );
    return {
      orderCount: monthOrders.length,
      revenue,
      cogs,
      expenses: monthExpenses,
      net: revenue - cogs - monthExpenses,
      deposits: sumBy(live.filter((o) => o.deposit_paid), "deposit_amount"),
      outstanding: sumBy(
        live.filter((o) => o.status !== "Completed"),
        "balance_due",
      ),
      needsAttention: orders.filter((o) => o.status === "New").length,
    };
  }, [orders, expenses]);

  const lowStock = products.filter(
    (p) =>
      p.reorder_threshold != null &&
      Number(p.stock_quantity) <= Number(p.reorder_threshold),
  );

  const recent = orders.slice(0, 6);

  if (loading) {
    return <p className="text-[13px] text-chocolate/50">Loading the kitchen…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[30px] leading-none text-chocolate">
          Good day, baker.
        </h1>
        <p className="mt-2 text-[12.5px] text-chocolate/50">
          Everything happening in the kitchen this month.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders this month"
          value={stats.orderCount}
          hint={`${stats.needsAttention} new to confirm`}
        />
        <StatCard label="Revenue" value={zar(stats.revenue)} tone="accent" hint="Orders taken this month" />
        <StatCard label="Deposits received" value={zar(stats.deposits)} tone="good" hint="50% deposits collected" />
        <StatCard label="Outstanding balances" value={zar(stats.outstanding)} tone="warn" hint="Due on collection" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Cost of goods" value={zar(stats.cogs)} hint="Ingredients per order" />
        <StatCard label="Expenses" value={zar(stats.expenses)} hint="Recorded this month" />
        <StatCard
          label="Net profit"
          value={zar(stats.net)}
          tone={stats.net >= 0 ? "good" : "accent"}
          hint="Revenue − cost of goods − expenses"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[18px] border border-sand">
          <div className="flex items-center justify-between border-b border-sand px-4 py-3">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
              Latest orders
            </h2>
            <Link
              to="/admin/orders"
              className="text-[10.5px] uppercase tracking-[0.14em] text-terracotta"
            >
              All orders
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-4 py-8 text-center text-[12.5px] text-chocolate/45">
              No orders yet — they'll appear here as soon as someone orders.
            </p>
          ) : (
            <ul className="divide-y divide-sand">
              {recent.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-chocolate">
                      {order.customer_name}
                    </p>
                    <p className="text-[11px] text-chocolate/45">
                      {order.order_ref} · {order.fulfilment} ·{" "}
                      {order.requested_date || "no date"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[12.5px] text-chocolate">{zar(order.total)}</p>
                    <p className="text-[10.5px] uppercase tracking-[0.1em] text-chocolate/40">
                      {order.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[18px] border border-sand">
          <div className="flex items-center justify-between border-b border-sand px-4 py-3">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
              Low stock
            </h2>
            <Link
              to="/admin/inventory"
              className="text-[10.5px] uppercase tracking-[0.14em] text-terracotta"
            >
              Inventory
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="px-4 py-8 text-center text-[12.5px] text-chocolate/45">
              Everything is above its reorder threshold.
            </p>
          ) : (
            <ul className="divide-y divide-sand">
              {lowStock.slice(0, 6).map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <span className="text-[12.5px] text-chocolate">
                    {product.flavor ? `${product.flavor} · ` : ""}
                    {product.name} {product.variant}
                  </span>
                  <span className="rounded-full bg-terracotta/12 px-2.5 py-1 text-[10.5px] text-terracotta">
                    {product.stock_quantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}