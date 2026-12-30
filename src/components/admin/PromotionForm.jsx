const EMPTY = {
  title: "",
  description: "",
  code: "",
  discount_type: "Percentage",
  discount_value: "",
  min_subtotal: "",
  start_date: "",
  end_date: "",
  active: true,
  show_on_site: true,
};

export default function PromotionForm({ value, onSubmit, onCancel, submitting }) {
  const initial = value
    ? {
        ...EMPTY,
        ...value,
        discount_value: value.discount_value ?? "",
        min_subtotal: value.min_subtotal ?? "",
      }
    : EMPTY;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onSubmit({
          title: String(data.get("title") || "").trim(),
          description: String(data.get("description") || "").trim(),
          code: String(data.get("code") || "").trim().toUpperCase(),
          discount_type: String(data.get("discount_type")),
          discount_value: Number(data.get("discount_value")) || 0,
          min_subtotal: Number(data.get("min_subtotal")) || 0,
          start_date: String(data.get("start_date") || ""),
          end_date: String(data.get("end_date") || ""),
          active: data.get("active") === "on",
          show_on_site: data.get("show_on_site") === "on",
        });
      }}
      className="grid gap-3 rounded-[18px] border border-sand bg-[#FBF5EA] p-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <label className="eb-label">Title</label>
        <input name="title" defaultValue={initial.title} className="eb-field" required />
      </div>
      <div className="sm:col-span-2">
        <label className="eb-label">Description</label>
        <textarea
          name="description"
          defaultValue={initial.description}
          className="eb-field min-h-[70px]"
        />
      </div>
      <div>
        <label className="eb-label">Promo code</label>
        <input
          name="code"
          defaultValue={initial.code}
          className="eb-field uppercase"
          placeholder="WEEKEND10"
        />
      </div>
      <div>
        <label className="eb-label">Discount type</label>
        <select
          name="discount_type"
          defaultValue={initial.discount_type}
          className="eb-field"
        >
          <option value="Percentage">Percentage</option>
          <option value="Fixed amount">Fixed amount</option>
        </select>
      </div>
      <div>
        <label className="eb-label">Discount value</label>
        <input
          name="discount_value"
          type="number"
          defaultValue={initial.discount_value}
          className="eb-field"
          required
        />
      </div>
      <div>
        <label className="eb-label">Minimum subtotal (R)</label>
        <input
          name="min_subtotal"
          type="number"
          defaultValue={initial.min_subtotal}
          className="eb-field"
        />
      </div>
      <div>
        <label className="eb-label">Starts</label>
        <input
          name="start_date"
          type="date"
          defaultValue={initial.start_date}
          className="eb-field"
        />
      </div>
      <div>
        <label className="eb-label">Ends</label>
        <input
          name="end_date"
          type="date"
          defaultValue={initial.end_date}
          className="eb-field"
        />
      </div>
      <label className="flex items-center gap-2 text-[12px] text-chocolate/70">
        <input
          name="active"
          type="checkbox"
          defaultChecked={initial.active}
          className="h-4 w-4 accent-[#B35C37]"
        />
        Active
      </label>
      <label className="flex items-center gap-2 text-[12px] text-chocolate/70">
        <input
          name="show_on_site"
          type="checkbox"
          defaultChecked={initial.show_on_site}
          className="h-4 w-4 accent-[#B35C37]"
        />
        Show on website
      </label>
      <div className="flex items-center gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-cream disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save promotion"}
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