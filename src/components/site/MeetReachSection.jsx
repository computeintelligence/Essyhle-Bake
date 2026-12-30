import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { BAKERY } from "@/lib/catalog";

export default function MeetReachSection() {
  return (
    <section className="px-7 pb-12 sm:px-10 sm:pb-14">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[26px] border border-sand bg-[#FBF5EA] p-7">
          <p className="eb-eyebrow">About us</p>
          <h2 className="mt-3 font-display text-[30px] leading-none text-chocolate sm:text-[34px]">
            Meet the Baker
          </h2>
          <p className="mt-4 text-[13.5px] leading-[1.8] text-chocolate/65">
            Essyhle Bake began in a home kitchen with one mission: to make people
            smile through pastries. Our baker balances both science and soul — and
            every item that leaves this kitchen is that balance, wrapped in paper
            and tied with string.
          </p>
          <Link
            to="/about"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-sand px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-chocolate/70 transition hover:border-gold hover:text-chocolate"
          >
            More about us <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-[26px] border border-sand bg-[#FBF5EA] p-7">
          <p className="eb-eyebrow">Reach out</p>
          <h2 className="mt-3 font-display text-[30px] leading-none text-chocolate sm:text-[34px]">
            Come say hello
          </h2>
          <div className="mt-4 space-y-1.5 text-[13.5px] leading-relaxed text-chocolate/70">
            <p>{BAKERY.address}</p>
            <a
              href={`tel:${BAKERY.phone.replace(/\s/g, "")}`}
              className="block hover:text-terracotta"
            >
              {BAKERY.phone}
            </a>
            <a href={`mailto:${BAKERY.email}`} className="block hover:text-terracotta">
              {BAKERY.email}
            </a>
            <p className="pt-2 text-chocolate/55">{BAKERY.hours}</p>
            <p className="text-chocolate/55">{BAKERY.delivery}</p>
          </div>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-terracotta px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-cream transition hover:bg-[#c2693f]"
          >
            Contact us <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}