import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// If running in Jest, use an in-memory database.
// This will not overwrite the database file used in prod.
const isTestDb = process.env.NODE_ENV === "test" || process.env.JEST_WORKER_ID !== undefined;

// Ensure data directory exists
const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir);
}

// If using test db, use in-memory. Otherwise use the db file
const dbPath = isTestDb ? ":memory:" : path.join(dbDir, "app.db");

/** The database instance which can be used by DAOs */
export const db = new Database(dbPath);

// Initializes the database schema.
function initDb() {
  db.exec(`
    -- User entries
    CREATE TABLE IF NOT EXISTS users (

      -- A unique, unchangeable ID for internal use
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The unique username
      username TEXT NOT NULL UNIQUE,

      -- The password hash, in bcrypt. Nullable for OAuth users.
      password_hash TEXT,

      -- The user's email address
      email TEXT NOT NULL UNIQUE,

      -- The user's full name
      name TEXT NOT NULL,

      -- OAuth provider (e.g. 'google') for OAuth-linked accounts
      oauth_provider TEXT,

      -- OAuth provider's user ID (e.g. Google 'sub')
      oauth_id TEXT,

      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Product metadata and identifying information
    CREATE TABLE IF NOT EXISTS products (

      -- A unique, unchangeable ID for internal use
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The name of the product
      name TEXT NOT NULL,

      -- The retailer of the product
      retailer TEXT NOT NULL,

      -- The product code
      product_code TEXT NOT NULL,

      -- The type of product code (GTIN, SKU, whatever)
      product_code_type TEXT NOT NULL,

      -- The overall review score
      review_score DOUBLE NOT NULL,

      -- The number of reviews
      reviews INTEGER NOT NULL,

      -- The product link, from original retailer
      product_link TEXT NOT NULL,

      -- The thumbnail url, from api
      thumbnail_url TEXT NOT NULL,

      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Price points for the product, at some point in time
    CREATE TABLE IF NOT EXISTS product_prices (

      -- An id to uniquely identify a price snapshot for this product
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The product this price belongs to
      product_id INTEGER REFERENCES products,

      price DOUBLE NOT NULL,

      -- The time this price was recorded
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Items in the user's cart. A user only has one cart, but it may contain many items.
    CREATE TABLE IF NOT EXISTS user_cart_items (

      -- A unique identifier for a single item in a user's cart.
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The user this cart item belongs to.
      user_id INTEGER REFERENCES users,

      -- The item in the cart
      product_id INTEGER REFERENCES products,

      -- When this item was added to cart
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    -- Search history for logged in users
    CREATE TABLE IF NOT EXISTS user_search_history (

      -- A unique identifier for a single search history item
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The user this history item belongs to
      user_id INTEGER REFERENCES users,

      -- The search phrase
      term TEXT NOT NULL,

      -- When this was created
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Cached search query phrases
    CREATE TABLE IF NOT EXISTS search_queries (

      -- The unique identifier for this search query
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The search query string (normalized)
      query TEXT NOT NULL UNIQUE,

      -- When this cache entry was created
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Relates query phrases to their result products, not in any particular order.
    CREATE TABLE IF NOT EXISTS query_search_results (

      -- The search query
      query_id INTEGER REFERENCES search_queries (id),

      -- The ID of the product returned in this search
      product_id INTEGER REFERENCES products (id)
    );

    -- Product reviews from users
    CREATE TABLE IF NOT EXISTS reviews (

      -- The identification number of the review
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      -- The product that is associated with the review
      product_id INTEGER REFERENCES products(id),

      -- The user that is associated with the review
      user_id INTEGER REFERENCES users(id),

      -- Ratings in floating-point
      rating REAL NOT NULL,

      -- The product review text
      review_text TEXT,

      -- When this review was created
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Product view history for users
    CREATE TABLE IF NOT EXISTS user_product_views (
      -- Unique identifier for each view
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      
      -- The user who viewed the product
      user_id INTEGER REFERENCES users(id),
      
      -- The product that was viewed
      product_id INTEGER REFERENCES products(id),
      
      -- When the product was viewed
      viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      -- Ensure no duplicate views for the same user-product pair
      UNIQUE(user_id, product_id)
    );
  `);
}

/**
 * Deletes all rows in FK-safe order. For tests and local resets only.
 * Child tables that reference users/products/search_queries are cleared first.
 */
export function clearDatabaseData() {
  db.prepare(`DELETE FROM query_search_results`).run();
  db.prepare(`DELETE FROM reviews`).run();
  db.prepare(`DELETE FROM user_cart_items`).run();
  db.prepare(`DELETE FROM user_search_history`).run();
  db.prepare(`DELETE FROM product_prices`).run();
  db.prepare(`DELETE FROM products`).run();
  db.prepare(`DELETE FROM search_queries`).run();
  db.prepare(`DELETE FROM users`).run();
  db.prepare('DELETE FROM user_product_views').run();
}

initDb();

// Migrations for existing databases
function runMigrations() {
  const migrations = [
    `ALTER TABLE users ADD COLUMN oauth_provider TEXT`,
    `ALTER TABLE users ADD COLUMN oauth_id TEXT`,
  ];
  for (const sql of migrations) {
    try { db.exec(sql); } catch { /* column already exists, ignore */ }
  }
}
runMigrations();