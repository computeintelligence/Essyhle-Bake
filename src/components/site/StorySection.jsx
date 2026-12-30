import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/catalog";

export default function StorySection() {
  return (
    <section className="px-7 pb-14 sm:px-10 sm:pb-16">
      <div className="grid items-center gap-7 sm:grid-cols-[0.85fr_1fr]">
        <div className="overflow-hidden rounded-[26px]">
          <Image
            src={IMAGES.baker}
            alt="Hands kneading dough on a flour-dusted table"
            className="h-[340px] w-full sm:h-[420px]"
            fittingType="fill"
          />
        </div>
        <div>
          <p className="eb-eyebrow">Our story</p>
          <h2 className="mt-3 font-display text-[34px] leading-[1.05] text-chocolate sm:text-[40px]">
            Flour, patience and a little stubbornness.
          </h2>
          <p className="mt-4 text-[13.5px] leading-[1.8] text-chocolate/65">
            Every tray starts the night before — dough rested, butter folded,
            flavours steeped. We bake to order so nothing sits, which is why we
            ask for a day's notice on trays and boxes.
          </p>
          <p className="mt-3 text-[13.5px] leading-[1.8] text-chocolate/65">
            Collection from the kitchen or delivery within 15km. A 50% deposit
            confirms your slot; the balance settles on collection.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-sand pt-5">
            <div>
              <p className="font-display text-[30px] leading-none text-terracotta">
                24h
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-chocolate/45">
                Bake notice
              </p>
            </div>
            <div>
              <p className="font-display text-[30px] leading-none text-terracotta">
                50%
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-chocolate/45">
                Deposit to confirm
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}