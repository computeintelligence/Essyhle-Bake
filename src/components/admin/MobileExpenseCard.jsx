import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { zar } from "@/lib/catalog";

export default function MobileExpenseCard({ expense, onDelete, onEdit }) {
  const [open, setOpen] = useState(false);

  return (
    <article className="rounded-[16px] border border-sand bg-cream p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-medium text-chocolate">
            {expense.category}
          </p>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-chocolate/40">
            {expense.date}
          </p>
        </div>
        <p className="shrink-0 text-[12.5px] text-chocolate">
          {zar(expense.amount)}
        </p>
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
          <p className="break-words">{expense.description || "No description"}</p>
          {expense.supplier && <p>Supplier: {expense.supplier}</p>}
          {expense.receipt_ref && <p>Receipt: {expense.receipt_ref}</p>}
          {expense.notes && <p className="break-words">Notes: {expense.notes}</p>}
          <div className="flex items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onEdit(expense)}
              className="text-[10px] uppercase tracking-[0.12em] text-terracotta"
            >
              Edit expense
            </button>
            <button
              type="button"
              onClick={() => onDelete(expense)}
              className="text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
            >
              Delete expense
            </button>
          </div>
        </div>
      )}
    </article>
  );
}