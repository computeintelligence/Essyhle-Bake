const NOTES = [
  {
    quote:
      "The scone trays vanished before the meeting even started. We order two now.",
    name: "Nomsa",
    detail: "Office order · Sandton",
  },
  {
    quote:
      "Blueberry muffins with real berries, not syrup. My kids ask for them by name.",
    name: "Thandi",
    detail: "Weekend box",
  },
  {
    quote:
      "Forty muffins for a church function, delivered warm and exactly on time.",
    name: "Pastor Ade",
    detail: "Church event",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="px-7 pb-14 sm:px-10 sm:pb-16">
      <div className="rounded-[26px] border border-sand bg-cream/70 p-7 sm:p-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eb-eyebrow">Kind words</p>
            <h2 className="mt-3 font-display text-[28px] leading-[1.08] text-chocolate sm:text-[34px]">
              Baked for tables that keep coming back.
            </h2>
          </div>
          <p className="text-[10.5px] uppercase tracking-[0.16em] text-chocolate/40">
            From our regulars
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {NOTES.map((note) => (
            <figure
              key={note.name}
              className="rounded-[20px] border border-sand bg-cream p-5"
            >
              <blockquote className="font-display text-[17px] leading-[1.5] text-chocolate">
                “{note.quote}”
              </blockquote>
              <figcaption className="mt-4 text-[10.5px] uppercase tracking-[0.16em] text-chocolate/45">
                {note.name}
                <span className="block text-[10px] tracking-[0.1em] text-chocolate/35">
                  {note.detail}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}