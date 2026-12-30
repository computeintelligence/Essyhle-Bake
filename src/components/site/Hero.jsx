import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import BrandMark from "@/components/site/BrandMark";
import { HERO_SLIDES } from "@/lib/hero-slides";

const SLIDE_MS = 4000;

export default function Hero() {
  const [index, setIndex] = useState(0);
  // Only slides already seen stay mounted, so the first paint fetches two hero
  // images instead of three — much faster on a slow connection.
  const seen = useRef(new Set([0]));
  const slide = HERO_SLIDES[index];

  useEffect(() => {
    seen.current.add(index);
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % HERO_SLIDES.length),
      SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <section className="relative isolate overflow-hidden">
      <div className="relative min-h-[600px] w-full sm:min-h-[660px]">
        {HERO_SLIDES.map((item, i) => {
          const active = i === index;
          const total = HERO_SLIDES.length;
          const previous = (index - 1 + total) % total;
          const mounted =
            i === index ||
            i === (index + 1) % total ||
            (i === previous && seen.current.has(previous));
          return (
            <div
              key={item.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {mounted && (
                <Image
                  src={item.image}
                  alt={item.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  quality={68}
                  className={`absolute inset-0 h-full w-full transition-transform duration-[5400ms] ease-out ${
                    active ? "scale-[1.07]" : "scale-100"
                  }`}
                  fittingType="fill"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#1B1109]/78 via-[#1B1109]/45 to-[#1B1109]/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1109]/70 via-transparent to-[#1B1109]/30" />
            </div>
          );
        })}

        <BrandMark className="pointer-events-none absolute -right-16 top-24 h-[420px] w-[420px] text-white/10 sm:h-[520px] sm:w-[520px]" />

        <div className="relative flex min-h-[600px] flex-col justify-end p-7 pt-32 sm:min-h-[660px] sm:p-12 lg:p-14">
          <div key={slide.id} className="eb-slide-in">
            <p className="eb-eyebrow !text-gold">{slide.eyebrow}</p>
            <h1 className="mt-4 max-w-[16ch] font-display text-[44px] leading-[1.02] tracking-[-0.02em] text-cream sm:text-[62px] lg:text-[70px]">
              {slide.title[0]}
              <br />
              {slide.title[1]}
            </h1>
            <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-cream/80 sm:text-base">
              {slide.text}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={slide.primary.to}
                className="rounded-full bg-[#B97B33] px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:bg-[#c98a3e]"
              >
                {slide.primary.label}
              </Link>
              <Link
                to={slide.secondary.to}
                className="rounded-full border border-cream/40 px-6 py-3 text-[12px] font-medium uppercase tracking-[0.14em] text-cream transition hover:border-cream hover:bg-cream/10"
              >
                {slide.secondary.label}
              </Link>
            </div>
            <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-cream/45">
              {slide.note}
            </p>
          </div>
        </div>

        <div className="absolute bottom-6 right-7 z-10 flex items-center gap-2 sm:bottom-8 sm:right-12">
          {HERO_SLIDES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === index
                  ? "w-9 bg-gold"
                  : "w-3 bg-cream/35 hover:bg-cream/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}