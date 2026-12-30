import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import PromotionForm from "@/components/admin/PromotionForm";
import { zar } from "@/lib/catalog";
import { toList } from "@/lib/admin-utils";

export const Route = createFileRoute("/_authed/admin/promotions")({
  component: PromotionsPage,
});

function PromotionsPage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const result = await backend.entities.Promotion.list({
      sort: "-created_date",
      limit: 100,
    });
    setPromotions(toList(result));
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const create = async (data) => {
    setSubmitting(true);
    try {
      await backend.entities.Promotion.create(data);
      setCreating(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const update = async (data) => {
    setSubmitting(true);
    try {
      await backend.entities.Promotion.update(editing.id, data);
      setEditing(null);
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const toggle = async (promotion, key) => {
    const patch = { [key]: !promotion[key] };
    await backend.entities.Promotion.update(promotion.id, patch);
    setPromotions((prev) =>
      prev.map((row) => (row.id === promotion.id ? { ...row, ...patch } : row)),
    );
  };

  const remove = async (promotion) => {
    await backend.entities.Promotion.delete(promotion.id);
    setPromotions((prev) => prev.filter((row) => row.id !== promotion.id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-chocolate">
            Promotions
          </h1>
          <p className="mt-2 text-[12px] text-chocolate/50">
            Active offers appear on the website and work as checkout codes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreating((value) => !value);
            setEditing(null);
          }}
          className="rounded-full bg-terracotta px-4 py-2 text-[10.5px] uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
        >
          {creating ? "Close" : "New promotion"}
        </button>
      </div>

      {creating && (
        <PromotionForm
          onSubmit={create}
          onCancel={() => setCreating(false)}
          submitting={submitting}
        />
      )}

      {loading ? (
        <p className="text-[13px] text-chocolate/50">Loading promotions…</p>
      ) : promotions.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-sand px-4 py-10 text-center text-[12.5px] text-chocolate/45">
          No promotions yet. Create one to show it on the website.
        </p>
      ) : (
        <div className="space-y-3">
          {promotions.map((promotion) => (
            <div key={promotion.id}>
              <article className="rounded-[18px] border border-sand p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-chocolate">
                      {promotion.title}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-chocolate/55">
                      {promotion.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[10.5px] uppercase tracking-[0.1em]">
                      <span className="rounded-full bg-terracotta/10 px-2.5 py-1 text-terracotta">
                        {promotion.discount_type === "Percentage"
                          ? `${promotion.discount_value}% off`
                          : `${zar(promotion.discount_value)} off`}
                      </span>
                      {promotion.code && (
                        <span className="rounded-full border border-sand px-2.5 py-1 text-chocolate/55">
                          {promotion.code}
                        </span>
                      )}
                      {promotion.min_subtotal > 0 && (
                        <span className="text-chocolate/40">
                          Min {zar(promotion.min_subtotal)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggle(promotion, "active")}
                      className={
                        promotion.active
                          ? "rounded-full bg-[#EFE4CE] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#8A5A1E]"
                          : "rounded-full bg-chocolate/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-chocolate/45"
                      }
                    >
                      {promotion.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggle(promotion, "show_on_site")}
                      className={
                        promotion.show_on_site
                          ? "rounded-full bg-[#F2E3D2] px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-[#9A5A31]"
                          : "rounded-full bg-chocolate/8 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] text-chocolate/45"
                      }
                    >
                      {promotion.show_on_site ? "On site" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(promotion);
                        setCreating(false);
                      }}
                      className="text-[10px] uppercase tracking-[0.12em] text-terracotta"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(promotion)}
                      className="text-[10px] uppercase tracking-[0.12em] text-chocolate/35 hover:text-destructive"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>

              {editing?.id === promotion.id && (
                <div className="mt-3">
                  <PromotionForm
                    value={promotion}
                    onSubmit={update}
                    onCancel={() => setEditing(null)}
                    submitting={submitting}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}