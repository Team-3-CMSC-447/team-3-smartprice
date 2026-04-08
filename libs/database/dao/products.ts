import { ProductAndLatestPrice } from "@/libs/api/search";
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
  review_score: number;
  reviews: number;
  product_link: string;
  thumbnail_url: string;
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
 * @param name The name of the product
 * @param retailer The retailer (amazon, walmart, etc). Should be standardized for filtering
 * @param product_code The product code value.
 * @param product_code_type The type of product code that `product_code` is. (upc, gtin, etc)
 * @param review_score The overall review score
 * @param reviews The number of reviews
 * @param product_link The link to original retailer listing
 * @param thumbnail_url The thumbnail url
 * @returns The product ID (if successful)
 */
export function createProduct(
  name: string, 
  retailer: string, 
  product_code: string, 
  product_code_type: string,
  review_score: number,
  reviews: number,
  product_link: string,
  thumbnail_url: string,
): number | null {
  const stmt = db.prepare(`
    INSERT INTO products (name, retailer, product_code, product_code_type, review_score, reviews, product_link, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(name, retailer, product_code, product_code_type, review_score, reviews, product_link, thumbnail_url);
  if(!result) return null;
  return result.lastInsertRowid as number;
}

/**
 * Add a price history value for this product, for right now.
 * @param product_id The product's id. Assumes the product already exists.
 * @param price The price value.
 * @returns The price entry's ID (if successful)
 */
export function addPriceHistoryEntryForProduct(product_id: number, price: number): number | null {
  const stmt = db.prepare(`INSERT INTO product_prices (product_id, price) VALUES (?, ?)`);
  const result = stmt.run(product_id, price);
  if(!result) return null;
  return result.lastInsertRowid as number;
}

/** Deletes a price history value by id */
export function deletePriceHistoryEntry(id: number): void {
  db.prepare(`DELETE FROM product_prices WHERE id = ?`).run(id);
}

/** Gets a product by its internal ID. */
export function getProductById(id: number): Product | null {
  const stmt = db.prepare(`SELECT * FROM products WHERE id = ?`);
  const result = stmt.get(id);
  if(!result) return null;
  return result as Product;
}

/** Gets a product by a product code. */
export function getProductByProductCode(product_code: string, product_code_type: string): Product | null {
  const stmt = db.prepare(`SELECT * FROM products WHERE product_code = ? AND product_code_type = ?`);
  const result = stmt.get(product_code, product_code_type);
  if(!result) return null;
  return result as Product;
}

/** Gets a product and its latest price, by its internal ID. */
export function getProductAndPriceById(id: number): ProductAndLatestPrice | null {
  const product = getProductById(id);
  if (!product) return null;
  const stmt = db.prepare(`SELECT * FROM product_prices WHERE product_id = ? ORDER BY created_at DESC LIMIT 1`);
  const priceResult = stmt.get(id) as any;
  if (!priceResult) return null;
  return { ...product, latest_price: priceResult.price } as ProductAndLatestPrice;
}

/** Deletes a product by its ID */
export function deleteProductById(id: number): void {
  db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
}

/**
 * Gets the entire price history of a product.
 * @returns An array of `ProductPriceEntry` objects sorted oldest -> newest. Null indicates failure.
 */
export function getCompleteProductPriceHistory(product_id: number): ProductPriceEntry[] | null {
  const stmt = db.prepare(`SELECT * FROM product_prices WHERE product_id = ? ORDER BY created_at ASC`);
  const rows = stmt.all(product_id);
  // if bad request, return null
  if(rows === undefined || rows === null) return null;
  // return an array which may be empty.
  return rows as ProductPriceEntry[];
}