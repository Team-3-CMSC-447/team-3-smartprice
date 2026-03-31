/*
 * SerpAPI utility functions for searching Google Shopping
 */

import { Product } from "../database/dao/products";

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
  shopping_results?: Array<{
    position: number;
    title: string;
    price: string;
    extracted_price?: number;
    rating?: number;
    reviews?: number;
    seller?: string;
    product_id?: string;
    serpapi_product_id?: string;
    link?: string;
    source?: string;
    thumbnail?: string;
  }>;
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

/*
 * Call SerpAPI Google Shopping search to get product information
 * @param query - The product search query
 * @param options - Optional parameters (num results, start index, etc)
 * @returns The full SerpAPI response with shopping results
 */
export async function searchGoogleShopping(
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
 * Extract just the shopping results from full SerpAPI response
 * @param query - The product search query
 * @param options - Optional parameters
 * @returns Array of shopping results with product details
 */
export async function getShoppingResults(
  query: string,
  options?: {
    numResults?: number;
    startIndex?: number;
  }
) {
  const response = await searchGoogleShopping(query, options);
  return response.shopping_results || [];
}

/**
 * 1. Wrangles API response data into our own internal products format
 * 2. Updates everything else tied to product data, like price history, reviews, etc.
 */
export function processResults(results: SerpAPIResponse["shopping_results"]): Product[] {

  // TODO: Process shopping results into product metadata and add them into the DB.

  return [];
}