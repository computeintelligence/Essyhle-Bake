import { createFileRoute, Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin, Clock, Truck } from "lucide-react";
import ContactForm from "@/components/site/ContactForm";
import { BAKERY } from "@/lib/catalog";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Essyhle Bake" },
      {
        name: "description",
        content:
          "Call, email or visit Essyhle Bake. Collection from the kitchen and delivery within 15km.",
      },
    ],
  }),
  component: ContactPage,
});

const DETAILS = [
  { icon: MapPin, label: "Kitchen", value: BAKERY.address },
  { icon: Phone, label: "Phone", value: BAKERY.phone, href: `tel:${BAKERY.phone.replace(/\s/g, "")}` },
  { icon: Mail, label: "Email", value: BAKERY.email, href: `mailto:${BAKERY.email}` },
  { icon: Clock, label: "Hours", value: BAKERY.hours },
  { icon: Truck, label: "Delivery", value: BAKERY.delivery },
];

function ContactPage() {
  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <p className="eb-eyebrow">Reach out</p>
      <h1 className="mt-3 max-w-[24ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[52px]">
        Tell us what you're celebrating.
      </h1>
      <p className="mt-4 max-w-[50ch] text-[13.5px] leading-[1.8] text-chocolate/60">
        Trays for a meeting, boxes for a birthday, or a loaf for the weekend —
        send a message and we'll confirm what the oven can do.
      </p>

      <div className="mt-9 grid gap-3 sm:grid-cols-2">
        {DETAILS.map(({ icon: Icon, label, value, href }) => (
          <div
            key={label}
            className="flex items-start gap-4 rounded-[20px] border border-sand p-5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F6EBDC] text-terracotta">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.18em] text-chocolate/40">
                {label}
              </p>
              {href ? (
                <a
                  href={href}
                  className="mt-1 block text-[14px] text-chocolate transition hover:text-terracotta"
                >
                  {value}
                </a>
              ) : (
                <p className="mt-1 text-[14px] text-chocolate">{value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-9">
        <ContactForm />
      </div>

      <div className="mt-9 overflow-hidden rounded-[26px] bg-[#2A1A0F] p-7 text-cream sm:p-10">
        <h2 className="font-display text-[28px] leading-tight sm:text-[34px]">
          Ready when you are.
        </h2>
        <p className="mt-3 max-w-[46ch] text-[13.5px] leading-[1.8] text-cream/65">
          Build your order in a minute, choose pickup or delivery, and secure it
          with a 50% deposit.
        </p>
        <Link
          to="/menu"
          className="mt-6 inline-flex rounded-full bg-terracotta px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
        >
          Place an order
        </Link>
      </div>
    </div>
  );
}