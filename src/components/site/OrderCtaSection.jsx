import { Link } from "@tanstack/react-router";
import { BAKERY } from "@/lib/catalog";

export default function OrderCtaSection() {
  return (
    <section id="contact" className="px-7 pb-12 sm:px-10 sm:pb-14">
      <div className="overflow-hidden rounded-[26px] bg-[#2A1A0F] p-7 text-cream sm:p-10">
        <div className="grid gap-8 sm:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eb-eyebrow !text-gold">How ordering works</p>
            <h2 className="mt-3 font-display text-[32px] leading-[1.05] sm:text-[40px]">
              Pay half now.
              <br />
              Collect the rest with your bliss.
            </h2>
            <p className="mt-4 max-w-[42ch] text-[13.5px] leading-[1.8] text-cream/65">
              Choose pickup or delivery, tell us the date, and settle a 50%
              deposit online. Your balance is paid on collection or delivery day.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-flex rounded-full bg-terracotta px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
            >
              Start your order
            </Link>
          </div>

          <div className="space-y-4 border-t border-cream/12 pt-6 text-[13px] leading-relaxed text-cream/65 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-gold">
                Visit
              </p>
              <p className="mt-1">{BAKERY.address}</p>
              <p>{BAKERY.hours}</p>
            </div>
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-gold">
                Talk to us
              </p>
              <a
                href={`tel:${BAKERY.phone.replace(/\s/g, "")}`}
                className="mt-1 block hover:text-cream"
              >
                {BAKERY.phone}
              </a>
              <a href={`mailto:${BAKERY.email}`} className="block hover:text-cream">
                {BAKERY.email}
              </a>
            </div>
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-gold">
                Delivery
              </p>
              <p className="mt-1">{BAKERY.delivery}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}