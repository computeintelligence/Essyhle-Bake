import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import StatCard from "@/components/admin/StatCard";
import ExpenseForm from "@/components/admin/ExpenseForm";
import MobileExpenseCard from "@/components/admin/MobileExpenseCard";
import { zar } from "@/lib/catalog";
import { currentMonth, isLive, monthOf, sumBy, toList } from "@/lib/admin-utils";

export const Route = createFileRoute("/_authed/admin/finance")({
  component: FinancePage,
});

function FinancePage() {
  const [month, setMonth] = useState(currentMonth());
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExpense, setShowExpense] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (editingExpense) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [editingExpense]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      backend.entities.Order.list({ sort: "-created_date", limit: 500 }),
      backend.entities.Expense.list({ sort: "-date", limit: 500 }),
    ])
      .then(([orderResult, expenseResult]) => {
        if (!active) return;
        setOrders(toList(orderResult));
        setExpenses(toList(expenseResult));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const report = useMemo(() => {
    const live = orders.filter((order) => isLive(order));
    const monthOrders = live.filter((order) => monthOf(order.created_date) === month);
    const monthExpenses = expenses.filter((expense) => monthOf(expense.date) === month);
    const revenue = sumBy(monthOrders, "total");
    const cogs = sumBy(monthOrders, "cost_total");
    const expenseTotal = sumBy(monthExpenses, "amount");

    const byCategory = monthExpenses.reduce((acc, expense) => {
      const key = expense.category || "Other";
      acc[key] = (acc[key] || 0) + (Number(expense.amount) || 0);
      return acc;
    }, {});

    return {
      orderCount: monthOrders.length,
      revenue,
      cogs,
      gross: revenue - cogs,
      expenseTotal,
      net: revenue - cogs - expenseTotal,
      deposits: sumBy(
        monthOrders.filter((order) => order.deposit_paid),
        "deposit_amount",
      ),
      outstanding: sumBy(
        monthOrders.filter((order) => order.status !== "Completed"),
        "balance_due",
      ),
      monthExpenses,
      byCategory,
    };
  }, [orders, expenses, month]);

  const saveExpense = async (data) => {
    setSubmitting(true);
    try {
      if (editingExpense) {
        await backend.entities.Expense.update(editingExpense.id, data);
        setExpenses((prev) =>
          prev.map((row) => (row.id === editingExpense.id ? { ...row, ...data } : row)),
        );
        setEditingExpense(null);
      } else {
        const created = await backend.entities.Expense.create(data);
        setExpenses((prev) => [created, ...prev]);
        setShowExpense(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const removeExpense = async (expense) => {
    await backend.entities.Expense.delete(expense.id);
    setExpenses((prev) => prev.filter((row) => row.id !== expense.id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-chocolate">
            Finance
          </h1>
          <p className="mt-2 text-[12px] text-chocolate/50">
            Profit and loss, deposits and expenses for the selected month.
          </p>
        </div>
        <input
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
          className="eb-field max-w-[180px]"
        />
      </div>

      {loading ? (
        <p className="text-[13px] text-chocolate/50">Loading the numbers…</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenue"
              value={zar(report.revenue)}
              tone="accent"
              hint={`${report.orderCount} orders`}
            />
            <StatCard label="Cost of goods" value={zar(report.cogs)} hint="Ingredients per order" />
            <StatCard label="Expenses" value={zar(report.expenseTotal)} hint="Recorded for the month" />
            <StatCard
              label="Net profit"
              value={zar(report.net)}
              tone={report.net >= 0 ? "good" : "accent"}
              hint="After cost of goods and expenses"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <section className="rounded-[18px] border border-sand">
              <h2 className="border-b border-sand px-4 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
                Profit & loss
              </h2>
              <dl className="divide-y divide-sand/70 text-[12.5px]">
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Revenue</dt>
                  <dd className="text-chocolate">{zar(report.revenue)}</dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Less cost of goods</dt>
                  <dd className="text-chocolate/70">−{zar(report.cogs)}</dd>
                </div>
                <div className="flex justify-between bg-[#FBF5EA] px-4 py-2.5 font-medium">
                  <dt className="text-chocolate">Gross profit</dt>
                  <dd className="text-chocolate">{zar(report.gross)}</dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Less expenses</dt>
                  <dd className="text-chocolate/70">−{zar(report.expenseTotal)}</dd>
                </div>
                <div className="flex justify-between bg-[#FBF5EA] px-4 py-3 font-medium">
                  <dt className="text-chocolate">Net profit</dt>
                  <dd className={report.net >= 0 ? "text-[#8A5A1E]" : "text-terracotta"}>
                    {zar(report.net)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-[18px] border border-sand">
              <h2 className="border-b border-sand px-4 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
                Cash position
              </h2>
              <dl className="divide-y divide-sand/70 text-[12.5px]">
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Deposits received</dt>
                  <dd className="text-chocolate">{zar(report.deposits)}</dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Outstanding balances</dt>
                  <dd className="text-chocolate">{zar(report.outstanding)}</dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-chocolate/60">Collected to date</dt>
                  <dd className="text-chocolate">
                    {zar(report.revenue - report.outstanding)}
                  </dd>
                </div>
              </dl>
              <div className="border-t border-sand px-4 py-3">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-chocolate/40">
                  Expenses by category
                </p>
                <ul className="mt-2 space-y-1 text-[12px] text-chocolate/70">
                  {Object.keys(report.byCategory).length === 0 ? (
                    <li className="text-chocolate/40">No expenses recorded.</li>
                  ) : (
                    Object.entries(report.byCategory).map(([category, amount]) => (
                      <li key={category} className="flex justify-between">
                        <span>{category}</span>
                        <span>{zar(amount)}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </section>
          </div>

          <section className="rounded-[18px] border border-sand">
            <div className="flex items-center justify-between border-b border-sand px-4 py-3">
              <h2 className="text-[12px] font-medium uppercase tracking-[0.14em] text-chocolate/60">
                Expenses · {month}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingExpense(null);
                  setShowExpense((value) => !value);
                }}
                className="rounded-full bg-terracotta px-3.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-cream"
              >
                {showExpense ? "Close" : "Add expense"}
              </button>
            </div>

            {(showExpense || editingExpense) && (
              <div ref={formRef} className="p-4">
                <ExpenseForm
                  key={editingExpense?.id || "new"}
                  initial={editingExpense}
                  onSubmit={saveExpense}
                  onCancel={() => {
                    setShowExpense(false);
                    setEditingExpense(null);
                  }}
                  submitting={submitting}
                />
              </div>
            )}

            <div className="space-y-2.5 p-3 sm:hidden">
              {report.monthExpenses.map((expense) => (
                <MobileExpenseCard
                  key={expense.id}
                  expense={expense}
                  onDelete={removeExpense}
                  onEdit={setEditingExpense}
                />
              ))}
            </div>

            {report.monthExpenses.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12.5px] text-chocolate/45">
                No expenses recorded for this month.
              </p>
            ) : (
              <table className="hidden w-full text-left sm:table">
                <thead>
                  <tr className="border-b border-sand bg-[#FBF5EA] text-[10px] uppercase tracking-[0.14em] text-chocolate/45">
                    <th className="px-4 py-2 font-medium">Date</th>
                    <th className="px-4 py-2 font-medium">Category</th>
                    <th className="px-4 py-2 font-medium">Description</th>
                    <th className="px-4 py-2 font-medium">Amount</th>
                    <th className="px-4 py-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {report.monthExpenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-sand/70">
                      <td className="px-4 py-2.5 text-[12px] text-chocolate/60">
                        {expense.date}
                      </td>
                      <td className="px-4 py-2.5 text-[12px] text-chocolate/60">
                        {expense.category}
                      </td>
                      <td className="px-4 py-2.5 text-[12px] text-chocolate">
                        {expense.description}
                        {expense.supplier ? (
                          <span className="text-chocolate/40"> · {expense.supplier}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-2.5 text-[12px] text-chocolate">
                        {zar(expense.amount)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setEditingExpense(expense)}
                            className="text-[10px] uppercase tracking-[0.12em] text-terracotta"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeExpense(expense)}
                            className="text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </div>
  );
}