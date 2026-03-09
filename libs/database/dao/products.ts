import { db } from "../database";

/**
 * A representation of a Product's metadata.
 */
export interface Product {
  id: number;
  name: string;
  retailer: string;
  product_code: string;
  product_code_type: string;
  created_at: string;
}

/**
 * A representation of a product's price at one point in time.
 */
export interface ProductPriceEntry {
  id: number; // this price entry's ID
  product_id: number // the product ID
  price: number;
  created_at: string;
}

/**
 * Registers a new product in the database. Note that this product won't have any price data associated by default
 * @param name 
 * @param retailer 
 * @param product_code 
 * @param product_code_type 
 * @returns The product ID (if successful)
 */
export function createProduct(name: string, retailer: string, product_code: string, product_code_type: string): number {
  const stmt = db.prepare(`INSERT INTO products (name, retailer, product_code, product_code_type) VALUES (?, ?, ?, ?)`);
  const result = stmt.run(name, retailer, product_code, product_code_type);
  return result.lastInsertRowid as number;
}

/**
 * Add a price history value for this product, for right now.
 * @param product_id The product's id. Assumes the product already exists.
 * @param price The price value.
 * @returns The price entry's ID (if successful)
 */
export function addPriceHistoryEntryForProduct(product_id: number, price: number): number {
  const stmt = db.prepare(`INSERT INTO product_prices (product_id, price) VALUES (?, ?)`);
  const result = stmt.run(product_id, price);
  return result.lastInsertRowid as number;
}

/** Gets a product by its internal ID. */
export function getProductById(id: number): Product | null {
  const stmt = db.prepare(`SELECT * FROM products WHERE id = ?`);
  return stmt.get(id) as Product | null;
}

/** Gets a product by a product code. */
export function getProductByProductCode(product_code: string, product_code_type: string): Product | null {
  const stmt = db.prepare(`SELECT * FROM products WHERE product_code = ? AND product_code_type = ?`);
  return stmt.get(product_code, product_code_type) as Product | null;
}

/** Deletes a product by its ID */
export function deleteProductById(id: number): void {
  db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
}

/**
 * Gets the entire price history of a product.
 * @returns An array of `ProductPriceEntry` objects sorted oldest -> newest.
 */
export function getCompleteProductPriceHistory(product_id: number): ProductPriceEntry[] | null {
  const stmt = db.prepare(`SELECT * FROM product_prices WHERE product_id = ? ORDER BY created_at ASC`);
  const rows = stmt.all(product_id) as ProductPriceEntry[];
  if (rows.length === 0) return null;
  return rows;
}