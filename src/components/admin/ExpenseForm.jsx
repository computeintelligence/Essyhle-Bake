const CATEGORIES = [
  "Ingredients",
  "Packaging",
  "Utilities",
  "Transport",
  "Equipment",
  "Marketing",
  "Other",
];

export default function ExpenseForm({ initial, onSubmit, onCancel, submitting }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onSubmit({
          date: String(data.get("date") || ""),
          category: String(data.get("category")),
          description: String(data.get("description") || "").trim(),
          amount: Number(data.get("amount")) || 0,
          supplier: String(data.get("supplier") || "").trim(),
          receipt_ref: String(data.get("receipt_ref") || "").trim(),
        });
      }}
      className="grid gap-3 rounded-[18px] border border-sand bg-[#FBF5EA] p-4 sm:grid-cols-2"
    >
      <div>
        <label className="eb-label">Date</label>
        <input
          name="date"
          type="date"
          className="eb-field"
          required
          defaultValue={initial?.date || ""}
        />
      </div>
      <div>
        <label className="eb-label">Category</label>
        <select
          name="category"
          className="eb-field"
          defaultValue={initial?.category || "Ingredients"}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="eb-label">Description</label>
        <input
          name="description"
          className="eb-field"
          placeholder="Flour, butter, eggs"
          defaultValue={initial?.description || ""}
        />
      </div>
      <div>
        <label className="eb-label">Amount (R)</label>
        <input
          name="amount"
          type="number"
          className="eb-field"
          required
          defaultValue={initial?.amount ?? ""}
        />
      </div>
      <div>
        <label className="eb-label">Supplier</label>
        <input name="supplier" className="eb-field" defaultValue={initial?.supplier || ""} />
      </div>
      <div>
        <label className="eb-label">Receipt reference</label>
        <input
          name="receipt_ref"
          className="eb-field"
          defaultValue={initial?.receipt_ref || ""}
        />
      </div>
      <div className="flex items-end gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-cream disabled:opacity-50"
        >
          {submitting ? "Saving…" : initial ? "Save changes" : "Add expense"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-sand px-4 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-chocolate/55"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}