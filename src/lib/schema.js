// The app's data model, now stored in Cloudflare D1. One table per entity; the
// field types drive both the SQL and the JSON conversion at the API edge.
//
// `access` mirrors the rules the app had on Base44: the storefront reads the
// catalog and journal publicly, the admin portal owns everything else.

export const ENTITIES = {
  Product: {
    table: "products",
    access: { read: "public", create: "admin", update: "admin", delete: "admin" },
    fields: {
      name: { type: "text" },
      category: { type: "text" },
      variant: { type: "text" },
      flavor: { type: "text" },
      price: { type: "real" },
      cost_price: { type: "real" },
      stock_quantity: { type: "real" },
      reorder_threshold: { type: "real" },
      available: { type: "bool" },
      image: { type: "text" },
      description: { type: "text" },
      sort_order: { type: "int" },
    },
  },
  Promotion: {
    table: "promotions",
    access: { read: "public", create: "admin", update: "admin", delete: "admin" },
    fields: {
      title: { type: "text" },
      description: { type: "text" },
      code: { type: "text" },
      discount_type: { type: "text" },
      discount_value: { type: "real" },
      min_subtotal: { type: "real" },
      start_date: { type: "text" },
      end_date: { type: "text" },
      active: { type: "bool" },
      show_on_site: { type: "bool" },
    },
  },
  BlogPost: {
    table: "blog_posts",
    access: { read: "public", create: "admin", update: "admin", delete: "admin" },
    fields: {
      title: { type: "text" },
      slug: { type: "text" },
      excerpt: { type: "text" },
      content: { type: "text" },
      cover_image: { type: "text" },
      category: { type: "text" },
      author: { type: "text" },
      published_date: { type: "text" },
      reading_time: { type: "int" },
      published: { type: "bool" },
      seo_title: { type: "text" },
      seo_description: { type: "text" },
    },
  },
  Order: {
    table: "orders",
    access: { read: "admin", create: "admin", update: "admin", delete: "admin" },
    fields: {
      order_ref: { type: "text" },
      customer_name: { type: "text" },
      customer_phone: { type: "text" },
      customer_email: { type: "text" },
      fulfilment: { type: "text" },
      delivery_address: { type: "text" },
      requested_date: { type: "text" },
      items: { type: "json" },
      subtotal: { type: "real" },
      discount: { type: "real" },
      promotion_code: { type: "text" },
      total: { type: "real" },
      deposit_amount: { type: "real" },
      deposit_paid: { type: "bool" },
      payment_status: { type: "text" },
      balance_due: { type: "real" },
      status: { type: "text" },
      notes: { type: "text" },
      cost_total: { type: "real" },
    },
  },
  Expense: {
    table: "expenses",
    access: { read: "admin", create: "admin", update: "admin", delete: "admin" },
    fields: {
      date: { type: "text" },
      category: { type: "text" },
      description: { type: "text" },
      amount: { type: "real" },
      supplier: { type: "text" },
      receipt_ref: { type: "text" },
      notes: { type: "text" },
    },
  },
  StockAdjustment: {
    table: "stock_adjustments",
    access: { read: "admin", create: "admin", update: "admin", delete: "admin" },
    fields: {
      product_id: { type: "text" },
      product_name: { type: "text" },
      quantity_change: { type: "real" },
      reason: { type: "text" },
      note: { type: "text" },
    },
  },
  ContactMessage: {
    table: "contact_messages",
    access: { read: "admin", create: "public", update: "admin", delete: "admin" },
    fields: {
      name: { type: "text" },
      email: { type: "text" },
      phone: { type: "text" },
      subject: { type: "text" },
      message: { type: "text" },
      status: { type: "text" },
      reply_note: { type: "text" },
    },
  },
  Subscriber: {
    table: "subscribers",
    access: { read: "admin", create: "admin", update: "admin", delete: "admin" },
    fields: {
      email: { type: "text" },
      name: { type: "text" },
      source: { type: "text" },
      active: { type: "bool" },
    },
  },
};

export const entityTable = (entity) => ENTITIES[entity]?.table ?? null;

export const isPublicRead = (entity) => ENTITIES[entity]?.access.read === "public";
