import { ProductAndLatestPrice } from "./search";

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from low to high.
 */
export function filterByPriceLowToHigh(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => a.latest_price - b.latest_price);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by price from high to low.
 */
export function filterByPriceHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => b.latest_price - a.latest_price);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings from high to low.
 */
export function filterByRatingsHighToLow(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => b.review_score - a.review_score);
}

/**
 * Filters products and returns a list of populated product data.
 * 
 * @param products An unsorted list of products matching some query.
 * 
 * @returns A list of products, sorted by ratings using some algorithm factoring in number of ratings and overall score.
 */
export function filterByRatingsBest(products: ProductAndLatestPrice[]): ProductAndLatestPrice[] {
  return products.sort((a, b) => {
    // Example formula: score = rating * log(reviews + 1)
    // This gives higher weight to reviews for popularity
    const scoreA = a.review_score * Math.log10(a.reviews + 1);
    const scoreB = b.review_score * Math.log10(b.reviews + 1);

    return scoreB - scoreA; // Highest score first
  });
}