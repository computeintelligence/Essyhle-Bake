import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { backend } from "@/api/backend";
import { zar } from "@/lib/catalog";
import { toList } from "@/lib/admin-utils";
import MobileProductCard from "@/components/admin/MobileProductCard";
import ProductDetailsDialog from "@/components/admin/ProductDetailsDialog";

const CATEGORIES = ["Scones", "Biscuits", "Muffins", "Loaves"];

const EMPTY_PRODUCT = {
  name: "",
  category: "Scones",
  variant: "",
  flavor: "",
  price: "",
  cost_price: "",
  stock_quantity: "",
  reorder_threshold: 4,
  image: "",
  description: "",
};

export const Route = createFileRoute("/_authed/admin/inventory")({
  component: InventoryPage,
});

function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [addError, setAddError] = useState("");
  const [detailsFor, setDetailsFor] = useState(null);

  const load = async () => {
    const result = await backend.entities.Product.list({
      sort: "sort_order",
      limit: 200,
    });
    setProducts(toList(result));
    setLoading(false);
  };

  useEffect(() => {
    load().catch(() => setLoading(false));
  }, []);

  const draftFor = (product) =>
    drafts[product.id] ?? {
      price: product.price ?? 0,
      cost_price: product.cost_price ?? 0,
      stock_quantity: product.stock_quantity ?? 0,
      available: product.available !== false,
    };

  const setDraft = (product, key, value) =>
    setDrafts((prev) => ({
      ...prev,
      [product.id]: { ...draftFor(product), [key]: value },
    }));

  const save = async (product) => {
    const draft = drafts[product.id];
    if (!draft) return;
    setSavingId(product.id);
    try {
      const payload = {
        price: Number(draft.price) || 0,
        cost_price: Number(draft.cost_price) || 0,
        stock_quantity: Number(draft.stock_quantity) || 0,
        available: Boolean(draft.available),
      };
      await backend.entities.Product.update(product.id, payload);

      const previousStock = Number(product.stock_quantity) || 0;
      if (previousStock !== payload.stock_quantity) {
        await backend.entities.StockAdjustment.create({
          product_id: product.id,
          product_name: `${product.flavor ? `${product.flavor} ` : ""}${product.name} ${product.variant}`,
          quantity_change: payload.stock_quantity - previousStock,
          reason: "Correction",
          note: "Updated from the inventory screen",
        });
      }

      setProducts((prev) =>
        prev.map((row) => (row.id === product.id ? { ...row, ...payload } : row)),
      );
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    } finally {
      setSavingId(null);
    }
  };

  const remove = async (product) => {
    const label = `${product.flavor ? `${product.flavor} ` : ""}${product.name} ${product.variant}`;
    if (
      !window.confirm(
        `Delete ${label.trim()}? It will be removed from the inventory and the website.`,
      )
    ) {
      return;
    }
    await backend.entities.Product.delete(product.id);
    setProducts((prev) => prev.filter((row) => row.id !== product.id));
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
  };

  const addProduct = async (event) => {
    event.preventDefault();
    setAddError("");
    if (!newProduct.name.trim() || !newProduct.variant.trim()) {
      setAddError("Give the product a name and a size.");
      return;
    }
    if (!newProduct.price) {
      setAddError("Add a selling price.");
      return;
    }
    await backend.entities.Product.create({
      name: newProduct.name.trim(),
      category: newProduct.category,
      variant: newProduct.variant.trim(),
      flavor: newProduct.flavor.trim(),
      price: Number(newProduct.price),
      cost_price: Number(newProduct.cost_price) || 0,
      stock_quantity: Number(newProduct.stock_quantity) || 0,
      reorder_threshold: Number(newProduct.reorder_threshold) || 0,
      image: newProduct.image.trim(),
      description: newProduct.description.trim(),
      available: true,
      sort_order: products.length + 1,
    });
    setNewProduct(EMPTY_PRODUCT);
    setShowAdd(false);
    await load();
  };

  if (loading) {
    return <p className="text-[13px] text-chocolate/50">Loading inventory…</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] leading-none text-chocolate">
            Inventory & pricing
          </h1>
          <p className="mt-2 text-[12px] text-chocolate/50">
            Prices, stock levels and what's visible on the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((value) => !value)}
          className="rounded-full bg-terracotta px-4 py-2 text-[10.5px] uppercase tracking-[0.14em] text-cream transition hover:bg-[#c2693f]"
        >
          {showAdd ? "Close" : "Add product"}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={addProduct}
          className="grid gap-3 rounded-[18px] border border-sand bg-[#FBF5EA] p-4 sm:grid-cols-2"
        >
          <div>
            <label className="eb-label">Name</label>
            <input
              className="eb-field"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              placeholder="Muffins"
            />
          </div>
          <div>
            <label className="eb-label">Category</label>
            <select
              className="eb-field"
              value={newProduct.category}
              onChange={(e) =>
                setNewProduct({ ...newProduct, category: e.target.value })
              }
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eb-label">Size / variant</label>
            <input
              className="eb-field"
              value={newProduct.variant}
              onChange={(e) =>
                setNewProduct({ ...newProduct, variant: e.target.value })
              }
              placeholder="Box of 12"
            />
          </div>
          <div>
            <label className="eb-label">Flavour (optional)</label>
            <input
              className="eb-field"
              value={newProduct.flavor}
              onChange={(e) =>
                setNewProduct({ ...newProduct, flavor: e.target.value })
              }
              placeholder="Blueberry"
            />
          </div>
          <div>
            <label className="eb-label">Price (R)</label>
            <input
              type="number"
              className="eb-field"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            />
          </div>
          <div>
            <label className="eb-label">Cost per unit (R)</label>
            <input
              type="number"
              className="eb-field"
              value={newProduct.cost_price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, cost_price: e.target.value })
              }
            />
          </div>
          <div>
            <label className="eb-label">Stock on hand</label>
            <input
              type="number"
              className="eb-field"
              value={newProduct.stock_quantity}
              onChange={(e) =>
                setNewProduct({ ...newProduct, stock_quantity: e.target.value })
              }
            />
          </div>
          <div>
            <label className="eb-label">Image URL</label>
            <input
              className="eb-field"
              value={newProduct.image}
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
              placeholder="https://…"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="eb-label">Description</label>
            <input
              className="eb-field"
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
            />
          </div>
          {addError && (
            <p className="text-[12px] text-destructive sm:col-span-2">{addError}</p>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-full bg-terracotta px-5 py-2.5 text-[10.5px] uppercase tracking-[0.14em] text-cream"
            >
              Save product
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5 lg:hidden">
        {products.map((product) => (
          <MobileProductCard
            key={product.id}
            product={product}
            draft={draftFor(product)}
            changed={Boolean(drafts[product.id])}
            saving={savingId === product.id}
            setDraft={setDraft}
            onSave={() => save(product)}
            onEditDetails={() => setDetailsFor(product)}
            onDelete={() => remove(product)}
          />
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-[18px] border border-sand lg:block">
        <table className="w-full min-w-[880px] text-left">
          <thead>
            <tr className="border-b border-sand bg-[#FBF5EA] text-[10px] uppercase tracking-[0.14em] text-chocolate/45">
              <th className="px-4 py-2.5 font-medium">Product</th>
              <th className="px-4 py-2.5 font-medium">Price</th>
              <th className="px-4 py-2.5 font-medium">Cost</th>
              <th className="px-4 py-2.5 font-medium">Stock</th>
              <th className="px-4 py-2.5 font-medium">On site</th>
              <th className="px-4 py-2.5 font-medium" />
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const draft = draftFor(product);
              const changed = Boolean(drafts[product.id]);
              return (
                <tr key={product.id} className="border-b border-sand/70">
                  <td className="px-4 py-2.5">
                    <p className="text-[12.5px] font-medium text-chocolate">
                      {product.flavor ? `${product.flavor} · ` : ""}
                      {product.name} {product.variant}
                    </p>
                    <p className="text-[10.5px] text-chocolate/40">
                      {product.category}
                    </p>
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="number"
                      value={draft.price}
                      onChange={(e) => setDraft(product, "price", e.target.value)}
                      className="w-24 rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
                    />
                    <span className="ml-2 text-[10.5px] text-chocolate/35">
                      {zar(product.price)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="number"
                      value={draft.cost_price}
                      onChange={(e) =>
                        setDraft(product, "cost_price", e.target.value)
                      }
                      className="w-24 rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="number"
                      value={draft.stock_quantity}
                      onChange={(e) =>
                        setDraft(product, "stock_quantity", e.target.value)
                      }
                      className={
                        Number(draft.stock_quantity) <=
                        Number(product.reorder_threshold ?? 0)
                          ? "w-20 rounded-lg border border-terracotta/60 bg-terracotta/5 px-2 py-1.5 text-[12px] outline-none"
                          : "w-20 rounded-lg border border-sand px-2 py-1.5 text-[12px] outline-none focus:border-terracotta"
                      }
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft(product, "available", !draft.available)
                      }
                      className={
                        draft.available
                          ? "rounded-full bg-[#EFE4CE] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[#8A5A1E]"
                          : "rounded-full bg-chocolate/8 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-chocolate/45"
                      }
                    >
                      {draft.available ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailsFor(product)}
                        className="rounded-full border border-sand px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-chocolate/60 transition hover:border-gold"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={!changed || savingId === product.id}
                        onClick={() => save(product)}
                        className="rounded-full bg-terracotta px-3.5 py-1.5 text-[10px] uppercase tracking-[0.12em] text-cream disabled:opacity-30"
                      >
                        {savingId === product.id ? "Saving" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(product)}
                        className="rounded-full border border-destructive/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-destructive/80 transition hover:border-destructive hover:text-destructive"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {detailsFor && (
        <ProductDetailsDialog
          key={detailsFor.id}
          product={detailsFor}
          open
          onOpenChange={(value) => {
            if (!value) setDetailsFor(null);
          }}
          onSaved={(patch) => {
            setProducts((prev) =>
              prev.map((row) => (row.id === detailsFor.id ? { ...row, ...patch } : row)),
            );
            setDetailsFor((prev) => (prev ? { ...prev, ...patch } : prev));
          }}
        />
      )}
    </div>
  );
}