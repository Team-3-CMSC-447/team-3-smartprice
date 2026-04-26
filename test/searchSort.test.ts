import {
    filterByPriceLowToHigh,
    filterByPriceHighToLow,
    filterByRatingsHighToLow,
    filterByRatingsBest,
    filterByPriceRange,
    filterByRatingsRange,
}   from "@/libs/api/filter";

// Simulates fake products
const mockProducts = () => [
    {
        id: 1,
        name: "TV A",
        latest_price: 120.43,
        review_score: 4.2,
        reviews: 10,
        retailer: "Store",
        product_code: "A1",
        product_code_type: "sku",
        product_link: "https://example.com/a",
        thumbnail_url: "https://example.com/a.jpg",
        created_at: "2026-01-01",
    },
    {
        id: 2,
        name: "Entity B",
        latest_price: 1028.23,
        review_score: 5.0,
        reviews: 100,
        retailer: "Store",
        product_code: "B1",
        product_code_type: "sku",
        product_link: "https://example.com/b",
        thumbnail_url: "https://example.com/b.jpg",
        created_at: "2026-01-02",
    },
    {
        id: 3,
        name: "TV C",
        latest_price: 1298.99,
        review_score: 4.5,
        reviews: 50,
        retailer: "Store",
        product_code: "C1",
        product_code_type: "sku",
        product_link: "https://example.com/c",
        thumbnail_url: "https://example.com/c.jpg",
        created_at: "2026-01-03",
    },
    {
        id: 4,
        name: "TV D",
        latest_price: 539.29,
        review_score: 3.3,
        reviews: 20,
        retailer: "Store",
        product_code: "D1",
        product_code_type: "sku",
        product_link: "https://example.com/d",
        thumbnail_url: "https://example.com/d.jpg",
        created_at: "2026-01-04",
    },
    {
        id: 5,
        name: "TV E",
        latest_price: 10249.99,
        review_score: 1.5,
        reviews: 5,
        retailer: "Store",
        product_code: "E1",
        product_code_type: "sku",
        product_link: "https://example.com/e",
        thumbnail_url: "https://example.com/e.jpg",
        created_at: "2026-01-05",
    },
];

describe("Search Sorting Tests", () => {
    // TEST: Price Low -> High
    test("sort price-low-to-high", () => {
        const products = mockProducts();
        const results = filterByPriceLowToHigh([...products])
        expect(results.map(p => p.latest_price)).toEqual([120.43, 539.29, 1028.23, 1298.99, 10249.99]);
    });

    // TEST: Price High -> Low
    test("sort price-high-to-low", () => {
        const products = mockProducts();
        const results = filterByPriceHighToLow([...products])
        expect(results.map(p => p.latest_price)).toEqual([10249.99, 1298.99, 1028.23, 539.29, 120.43]);
    });

    // TEST: Ratings High -> Low
    test("sort ratings-high-to-low", () => {
        const products = mockProducts();
        const results = filterByRatingsHighToLow([...products])
        expect(results.map(p => p.review_score)).toEqual([5.0, 4.5, 4.2, 3.3, 1.5]);
    });

    // TEST: Ratings Best
    test("sort ratings-best", () => {
        const products = mockProducts();
        const results = filterByRatingsBest([...products])
        expect(results.map(p => p.id)).toEqual([2, 3, 1, 4, 5]);
    });
});