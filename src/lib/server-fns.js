import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createRecord, getRecord, listRecords, updateRecord } from "@/lib/db.server";

const DEPOSIT_RATE = 0.5;

const round2 = (value) => Math.round(value * 100) / 100;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Public catalog + the promotions shown on the website. */
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const [products, promotions, posts] = await Promise.all([
    listRecords("Product", { available: true }, { sort: "sort_order", limit: 200 }),
    listRecords("Promotion", { active: true, show_on_site: true }, { sort: "-created_date", limit: 12 }),
    listRecords("BlogPost", { published: true }, { sort: "-published_date", limit: 3 }),
  ]);
  return { products, promotions, posts };
});

const orderInput = z.object({
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z.string().trim().min(6).max(40),
  customer_email: z.string().trim().max(160).regex(emailPattern, "Enter a valid email address"),
  fulfilment: z.enum(["Pickup", "Delivery"]),
  delivery_address: z.string().trim().max(300).optional().nullable(),
  requested_date: z.string().trim().min(4).max(40),
  notes: z.string().trim().max(1000).optional().nullable(),
  promotion_code: z.string().trim().max(40).optional().nullable(),
  items: z
    .array(
      z.object({
        product_id: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(40),
});

/**
 * Creates an order for a website visitor. Prices, discounts and the 50% deposit
 * are always recalculated on the server from stored products.
 */
export const createOrder = createServerFn({ method: "POST" })
  .validator(orderInput)
  .handler(async ({ data }) => {
    const products = await Promise.all(
      data.items.map((item) => getRecord("Product", item.product_id)),
    );

    const lines = data.items.map((item, index) => {
      const product = products[index];
      if (!product) {
        throw Object.assign(new Error("That product is no longer on the menu"), { status: 404 });
      }
      const unitPrice = Number(product.price) || 0;
      const lineTotal = round2(unitPrice * item.quantity);
      return {
        product_id: product.id,
        name: product.name,
        variant: product.variant ?? "",
        flavor: product.flavor ?? "",
        quantity: item.quantity,
        unit_price: unitPrice,
        line_total: lineTotal,
        cost_total: round2((Number(product.cost_price) || 0) * item.quantity),
      };
    });

    const subtotal = round2(lines.reduce((sum, line) => sum + line.line_total, 0));

    let promotion = null;
    const code = (data.promotion_code || "").trim().toUpperCase();
    if (code) {
      const found = (
        await listRecords("Promotion", { code, active: true }, { limit: 1 })
      )[0];
      const today = new Date().toISOString().slice(0, 10);
      const inWindow =
        found &&
        (!found.start_date || found.start_date <= today) &&
        (!found.end_date || found.end_date >= today) &&
        (!found.min_subtotal || subtotal >= found.min_subtotal);
      if (inWindow) promotion = found;
    }

    let discount = 0;
    if (promotion) {
      discount =
        promotion.discount_type === "Percentage"
          ? round2((subtotal * Number(promotion.discount_value)) / 100)
          : round2(Number(promotion.discount_value));
      discount = Math.min(discount, subtotal);
    }

    const total = round2(subtotal - discount);
    const depositAmount = round2(total * DEPOSIT_RATE);
    const balanceDue = round2(total - depositAmount);
    const costTotal = round2(
      lines.reduce((sum, line) => sum + line.cost_total, 0),
    );
    const orderRef = `EB-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    const order = await createRecord("Order", {
      order_ref: orderRef,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      customer_email: data.customer_email,
      fulfilment: data.fulfilment,
      delivery_address: data.delivery_address || "",
      requested_date: data.requested_date,
      items: lines,
      subtotal,
      discount,
      promotion_code: promotion?.code || "",
      total,
      deposit_amount: depositAmount,
      deposit_paid: false,
      payment_status: "Awaiting deposit",
      balance_due: balanceDue,
      status: "New",
      notes: data.notes || "",
      cost_total: costTotal,
    });

    return {
      order_ref: order.order_ref,
      total,
      deposit_amount: depositAmount,
      balance_due: balanceDue,
      fulfilment: order.fulfilment,
      requested_date: order.requested_date,
      discount_applied: Boolean(promotion),
    };
  });

/** Published journal posts, newest first. */
export const getBlogPosts = createServerFn({ method: "GET" }).handler(async () =>
  listRecords("BlogPost", { published: true }, { sort: "-published_date", limit: 24 }),
);

/** One published post by slug, or null. */
export const getBlogPost = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().trim().min(1).max(120) }))
  .handler(async ({ data }) => {
    const found = (
      await listRecords("BlogPost", { slug: data.slug, published: true }, { limit: 1 })
    )[0];
    return found ?? null;
  });

const subscribeInput = z.object({
  email: z
    .string()
    .trim()
    .max(160)
    .regex(emailPattern, "Enter a valid email address"),
  source: z.string().trim().max(40).optional(),
});

/** Newsletter signup — one record per email address. */
export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .validator(subscribeInput)
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const existing = (await listRecords("Subscriber", { email }, { limit: 1 }))[0];

    if (existing) {
      if (existing.active === false) {
        await updateRecord("Subscriber", existing.id, { active: true });
      }
      return { subscribed: true, returning: true };
    }

    await createRecord("Subscriber", {
      email,
      source: data.source || "Website",
      active: true,
    });
    return { subscribed: true, returning: false };
  });
