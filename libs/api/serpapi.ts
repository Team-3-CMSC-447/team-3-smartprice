/*
 * SerpAPI utility functions for searching Google Shopping
 */

import { addPriceHistoryEntryForProduct, createProduct, getProductById, getProductByProductCode, Product } from "../database/dao/products";
import { ProductAndLatestPrice } from "./search";

interface SerpAPIParams {
  q: string;
  engine?: string;
  api_key?: string;
  num?: number;
  start?: number;
}

interface SerpAPIResponse {
  search_parameters?: {
    engine: string;
    q: string;
    type: string;
  };
  shopping_results?: Array<ShoppingResult>;
  inline_products?: Array<any>;
  knowledge_graph?: Record<string, any>;
  error?: string;
  search_metadata?: {
    created_at: string;
    processed_at: string;
    google_shopping_url: string;
    raw_html_file: string;
    prettify_html_file: string;
  };
}

// a single result. Can be mapped onto a 'Product'
interface ShoppingResult {
  position: number;
  title: string;
  price: string;
  extracted_price: number;
  rating: number;
  reviews: number;
  seller ?: string;
  product_id: string;
  serpapi_product_id ?: string;
  product_link: string;
  source ?: string;
  thumbnail: string;
}

/**
 * Call SerpAPI Google Shopping search to get product information
 * @param query - The product search query
 * @param options - Optional parameters (num results, start index, etc)
 * @returns The full SerpAPI response with shopping results
 */
async function searchGoogleShopping(
  query: string,
  options?: {
    numResults?: number;
    startIndex?: number;
  }
): Promise<SerpAPIResponse> {
  const apiKey = process.env.SERPAPI_KEY;

  if (!apiKey) {
    throw new Error("SERPAPI_KEY is not configured in environment variables");
  }

  if (!query || query.trim().length === 0) {
    throw new Error("Search query is required");
  }

  const params: SerpAPIParams = {
    q: query,
    engine: "google_shopping",
    api_key: apiKey,
    num: options?.numResults || 10,
  };

  if (options?.startIndex !== undefined) {
    params.start = options.startIndex;
  }

  // Build query string
  const queryString = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  ).toString();

  const url = `https://serpapi.com/search?${queryString}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // Add timeout
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(
        `SerpAPI request failed with status ${response.status}: ${response.statusText}`
      );
    }

    const data: SerpAPIResponse = await response.json();

    if (data.error) {
      throw new Error(`SerpAPI error: ${data.error}`);
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Network error while calling SerpAPI: ${error.message}`);
    }
    throw error;
  }
}

/**
 * 1. Wrangles API response data into our own internal products format
 * 2. Updates everything else tied to product data, like price history, reviews, etc.
 * 
 * @returns A list of products with latest prices, unsorted.
 */
export async function getShoppingResults(
  query: string,
  options?: {
    numResults?: number;
    startIndex?: number;
  }
): Promise<ProductAndLatestPrice[]> {
  const response = await searchGoogleShopping(query, options);
  const apiProducts = response.shopping_results || [];
  const products: ProductAndLatestPrice[] = [];

  apiProducts.forEach((apiProduct: ShoppingResult) => {
    let productAndPrice: ProductAndLatestPrice;
    // check if the product already exists in our DB
    let dbProduct = getProductByProductCode(String(apiProduct.product_id), "serpapi");

    // If it doesnt exist, create one for it
    if(!dbProduct) {
      let dbProductId = createProduct(
        apiProduct.title, 
        apiProduct.source || "Unknown", 
        apiProduct.product_id,
        "serpapi", 
        apiProduct.rating ?? 0,  // Defaults to 0
        apiProduct.reviews ?? 0, // Defaults to 0
        apiProduct.product_link, 
        apiProduct.thumbnail
      );
      if(!dbProductId) return;
      dbProduct = getProductById(dbProductId);
      if(!dbProduct) return;
    }
    
    // Add a new point in product price history
    addPriceHistoryEntryForProduct(dbProduct.id, apiProduct.extracted_price);

    // Build a product with latest price object using current price value
    productAndPrice = { ...dbProduct, latest_price: apiProduct.extracted_price }

    // add this product onto the result set
    products.push(productAndPrice);
  });

  return products;
}