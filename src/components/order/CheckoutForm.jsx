export default function CheckoutForm({ form, setField, minDate }) {
  const isDelivery = form.fulfilment === "Delivery";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="eb-label" htmlFor="customer_name">
            Full name
          </label>
          <input
            id="customer_name"
            className="eb-field"
            value={form.customer_name}
            onChange={(e) => setField("customer_name", e.target.value)}
            placeholder="Thandi Mokoena"
            autoComplete="name"
          />
        </div>
        <div>
          <label className="eb-label" htmlFor="customer_phone">
            Phone
          </label>
          <input
            id="customer_phone"
            className="eb-field"
            value={form.customer_phone}
            onChange={(e) => setField("customer_phone", e.target.value)}
            placeholder="082 000 0000"
            autoComplete="tel"
          />
        </div>
      </div>

      <div>
        <label className="eb-label" htmlFor="customer_email">
          Email
        </label>
        <input
          id="customer_email"
          type="email"
          className="eb-field"
          value={form.customer_email}
          onChange={(e) => setField("customer_email", e.target.value)}
          placeholder="you@email.com"
          autoComplete="email"
        />
      </div>

      <div>
        <span className="eb-label">Pickup or delivery</span>
        <div className="grid grid-cols-2 gap-2">
          {["Pickup", "Delivery"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setField("fulfilment", option)}
              className={
                form.fulfilment === option
                  ? "rounded-xl border border-terracotta bg-terracotta/10 px-3 py-2.5 text-[12.5px] font-medium text-terracotta"
                  : "rounded-xl border border-sand px-3 py-2.5 text-[12.5px] text-chocolate/60 transition hover:border-gold"
              }
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {isDelivery && (
        <div>
          <label className="eb-label" htmlFor="delivery_address">
            Delivery address
          </label>
          <textarea
            id="delivery_address"
            className="eb-field min-h-[76px]"
            value={form.delivery_address}
            onChange={(e) => setField("delivery_address", e.target.value)}
            placeholder="Street, suburb, city"
          />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="eb-label" htmlFor="requested_date">
            {isDelivery ? "Delivery date" : "Collection date"}
          </label>
          <input
            id="requested_date"
            type="date"
            min={minDate}
            className="eb-field"
            value={form.requested_date}
            onChange={(e) => setField("requested_date", e.target.value)}
          />
        </div>
        <div>
          <label className="eb-label" htmlFor="notes">
            Notes (optional)
          </label>
          <input
            id="notes"
            className="eb-field"
            value={form.notes}
            onChange={(e) => setField("notes", e.target.value)}
            placeholder="Allergies, message on the box…"
          />
        </div>
      </div>
    </div>
  );
}