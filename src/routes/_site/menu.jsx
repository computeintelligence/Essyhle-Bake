import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { getCatalog } from "@/lib/server-fns";
import { zar } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";

const ORDER = ["Scones", "Biscuits", "Muffins", "Loaves"];

export const Route = createFileRoute("/_site/menu")({
  loader: async () => await getCatalog(),
  head: () => ({
    meta: [
      { title: "Menu & prices — Essyhle Bake" },
      {
        name: "description",
        content:
          "Scones, biscuits, muffins and loaves with prices. Baked to order with a 50% deposit.",
      },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { products } = Route.useLoaderData();
  const groups = ORDER.map((category) => ({
    category,
    items: products.filter((p) => p.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="px-7 pb-16 pt-28 sm:px-10 sm:pt-32">
      <p className="eb-eyebrow">The menu</p>
      <h1 className="mt-3 max-w-[22ch] font-display text-[40px] leading-[1.02] text-chocolate sm:text-[52px]">
        Baked to order, priced honestly.
      </h1>
      <p className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.8] text-chocolate/60">
        Everything is made the day you collect it. A 50% deposit confirms your
        slot; the balance settles on collection or delivery.
      </p>

      <div className="mt-10 space-y-10">
        {groups.map((group) => {
          const image = group.items[0]?.image;
          return (
            <section key={group.category}>
              <div className="flex items-center gap-4">
                <h2 className="font-display text-[28px] leading-none text-chocolate sm:text-[32px]">
                  {group.category}
                </h2>
                <span className="eb-rule flex-1" />
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-[0.55fr_1fr]">
                <div className="overflow-hidden rounded-[22px]">
                  <Image
                    src={image}
                    alt={group.category}
                    className="h-[180px] w-full sm:h-full"
                    fittingType="fill"
                  />
                </div>
                <ul className="divide-y divide-sand">
                  {group.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div>
                        <p className="text-[14px] font-medium text-chocolate">
                          {item.flavor ? `${item.flavor} · ` : ""}
                          {item.variant}
                        </p>
                        <p className="text-[11.5px] text-chocolate/45">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <span className="font-display text-[20px] text-terracotta">
                          {zar(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={(event) => {
                            flyToCart(item.image, event.currentTarget);
                            addToCart(item.id);
                            toast.success(
                              `${item.flavor ? `${item.flavor} · ` : ""}${item.variant} added to your cart`,
                            );
                          }}
                          className="rounded-full border border-sand px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-chocolate/60 transition hover:border-gold hover:text-chocolate"
                        >
                          Add
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}