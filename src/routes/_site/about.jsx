import { createFileRoute, Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { IMAGES, BAKERY } from "@/lib/catalog";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "Our story — Essyhle Bake" },
      {
        name: "description",
        content:
          "Essyhle Bake is a small home kitchen turned bakery, baking scones, biscuits, muffins and loaves to order.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="pb-16 pt-28 sm:pt-32">
      <div className="px-7 sm:px-10">
        <p className="eb-eyebrow">Our story</p>
        <h1 className="mt-3 max-w-[26ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[52px]">
          Bliss in every bite, baked one tray at a time.
        </h1>
      </div>

      <div className="mt-8 grid gap-0 sm:grid-cols-2">
        <Image
          src={IMAGES.baker}
          alt="Dough being kneaded on a flour-dusted table"
          className="h-[320px] w-full sm:h-[460px]"
          fittingType="fill"
        />
        <div className="px-7 py-8 sm:px-10">
          <p className="text-[13.5px] leading-[1.85] text-chocolate/65">
            Essyhle Bake started the way most good things do — with a tray of
            scones, a borrowed oven and a kitchen that smelled too good to keep
            to ourselves. Today the recipes are still mixed by hand, still
            weighed by eye and feel, and still baked the morning you collect
            them.
          </p>
          <p className="mt-4 text-[13.5px] leading-[1.85] text-chocolate/65">
            We keep the menu deliberately small. Scones with a feather-light
            crumb, biscuits with real butter, muffins with fruit you can see, and
            loaves that slice thick and toast beautifully. Nothing sits on a
            shelf waiting; every order is a fresh batch.
          </p>
          <div className="mt-7 grid grid-cols-2 gap-5 border-t border-sand pt-6">
            <div>
              <p className="font-display text-[30px] leading-none text-terracotta">
                100%
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-chocolate/45">
                Baked to order
              </p>
            </div>
            <div>
              <p className="font-display text-[30px] leading-none text-terracotta">
                24h
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-chocolate/45">
                Notice on trays
              </p>
            </div>
          </div>
          <Link
            to="/menu"
            className="mt-7 inline-flex rounded-full bg-terracotta px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
          >
            See the menu
          </Link>
        </div>
      </div>

      <div className="mx-7 mt-10 rounded-[26px] bg-[#F6EBDC] p-7 sm:mx-10 sm:p-10">
        <h2 className="font-display text-[28px] leading-none text-chocolate">
          Where to find us
        </h2>
        <div className="mt-4 grid gap-6 text-[13px] leading-relaxed text-chocolate/70 sm:grid-cols-3">
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-terracotta">
              Kitchen
            </p>
            <p className="mt-1">{BAKERY.address}</p>
          </div>
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-terracotta">
              Hours
            </p>
            <p className="mt-1">{BAKERY.hours}</p>
          </div>
          <div>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-terracotta">
              Delivery
            </p>
            <p className="mt-1">{BAKERY.delivery}</p>
          </div>
        </div>
      </div>
    </div>
  );
}