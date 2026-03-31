import { Product } from "../database/dao/products";
import { ProductAndLatestPrice } from "./search";

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from low to high.
 */
export function filterByPriceLowToHigh(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from high to low.
 */
export function filterByPriceHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings from high to low.
 */
export function filterByRatingsHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings using some algorithm factoring in number of ratings and overall score.
 */
export function filterByRatingsBest(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  // TODO: Implement
  return [];
}