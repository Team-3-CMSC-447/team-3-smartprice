import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Ensure data directory exists
const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir);
}

const dbPath = path.join(dbDir, "app.db");

/** The database instance which can be used by DAOs */
export const db = new Database(dbPath);

// TODO: Work in progress, schema isnt fully figured out yet
db.exec(`
  -- User entries
  CREATE TABLE IF NOT EXISTS users (

    -- A unique, unchangeable ID for internal use
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    -- The unique username
    username TEXT NOT NULL UNIQUE,

    -- The password hash, in bcrypt
    password_hash TEXT NOT NULL,

    -- The user's email address
    email TEXT NOT NULL UNIQUE,

    -- The user's full name
    name TEXT NOT NULL,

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
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users,
  term TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);
