-- Essyhle Bake on Cloudflare D1. One table per entity the app used on Base44,
-- plus accounts, sessions and password-reset tokens.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  password_hash TEXT NOT NULL,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_date TEXT NOT NULL,
  expires_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT,
  category TEXT,
  variant TEXT,
  flavor TEXT,
  price REAL,
  cost_price REAL,
  stock_quantity REAL,
  reorder_threshold REAL,
  available INTEGER DEFAULT 1,
  image TEXT,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS products_sort ON products (sort_order);

CREATE TABLE IF NOT EXISTS promotions (
  id TEXT PRIMARY KEY,
  title TEXT,
  description TEXT,
  code TEXT,
  discount_type TEXT,
  discount_value REAL,
  min_subtotal REAL,
  start_date TEXT,
  end_date TEXT,
  active INTEGER DEFAULT 1,
  show_on_site INTEGER DEFAULT 1,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id TEXT PRIMARY KEY,
  title TEXT,
  slug TEXT,
  excerpt TEXT,
  content TEXT,
  cover_image TEXT,
  category TEXT,
  author TEXT,
  published_date TEXT,
  reading_time INTEGER,
  published INTEGER DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS blog_posts_slug ON blog_posts (slug);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_ref TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  fulfilment TEXT,
  delivery_address TEXT,
  requested_date TEXT,
  items TEXT,
  subtotal REAL,
  discount REAL,
  promotion_code TEXT,
  total REAL,
  deposit_amount REAL,
  deposit_paid INTEGER DEFAULT 0,
  payment_status TEXT,
  balance_due REAL,
  status TEXT,
  notes TEXT,
  cost_total REAL,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  date TEXT,
  category TEXT,
  description TEXT,
  amount REAL,
  supplier TEXT,
  receipt_ref TEXT,
  notes TEXT,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stock_adjustments (
  id TEXT PRIMARY KEY,
  product_id TEXT,
  product_name TEXT,
  quantity_change REAL,
  reason TEXT,
  note TEXT,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  phone TEXT,
  subject TEXT,
  message TEXT,
  status TEXT DEFAULT 'New',
  reply_note TEXT,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subscribers (
  id TEXT PRIMARY KEY,
  email TEXT,
  name TEXT,
  source TEXT,
  active INTEGER DEFAULT 1,
  created_by TEXT,
  created_date TEXT NOT NULL,
  updated_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS subscribers_email ON subscribers (email);
