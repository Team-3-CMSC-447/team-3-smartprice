import { Product } from "../database/dao/products";

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param productIds An unsorted list of product Ids matching some query.
 * 
 * @returns A list of products, sorted by price from low to high.
 */
export function filterByPriceLowToHigh(productIds: number[]): Product[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param productIds An unsorted list of product Ids matching some query.
 * 
 * @returns A list of products, sorted by price from high to low.
 */
export function filterByPriceHighToLow(productIds: number[]): Product[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param productIds An unsorted list of product Ids matching some query.
 * 
 * @returns A list of products, sorted by ratings from high to low.
 */
export function filterByRatingsHighToLow(productIds: number[]): Product[] {
  // TODO: Implement
  return [];
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param productIds An unsorted list of product Ids matching some query.
 * 
 * @returns A list of products, sorted by ratings using some algorithm factoring in number of ratings and overall score.
 */
export function filterByRatingsBest(productIds: number[]): Product[] {
  // TODO: Implement
  return [];
}