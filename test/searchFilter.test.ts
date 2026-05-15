import {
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
    // TEST: Price 0 -> Number.MAX_SAFE_INTEGER
    test("filter price-range 0-max integer", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], 0, Number.MAX_SAFE_INTEGER)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4, 5])
    });

    // TEST: Price 0 -> 5000
    test("filter price-range 0-5000", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], 0, 5000)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4])
    });

    // TEST: Price 500 -> 10000
    test("filter price-range 500-10000", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], 500, 10000)
        expect(results.map(p => p.id)).toEqual([2, 3, 4])
    });

    // TEST: Price 10000 -> 10000
    test("filter price-range 10000-10000", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], 10000, 10000)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Price -1 -> -1
    test("filter price-range (-1)-(-1)", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], -1, -1)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Price -1 -> 5000
    test("filter price-range (-1)-5000", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], -1, 5000)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4])
    });

    // TEST: Price 0 -> -1
    test("filter price-range 0-(-1)", () => {
        const products = mockProducts();
        const results = filterByPriceRange([...products], 0, -1)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Ratings 0 -> Number.MAX_SAFE_INTEGER
    test("filter ratings-range 0-max integer", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, Number.MAX_SAFE_INTEGER)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4, 5])
    });

    // TEST: Ratings 0 -> 5
    test("filter ratings-range 0-5", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, 5)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4, 5])
    });

    // TEST: Ratings 0 -> 3.5
    test("filter ratings-range 0-3.5", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, 3.5)
        expect(results.map(p => p.id)).toEqual([4, 5])
    });

    // TEST: Ratings 0 -> 1.2
    test("filter ratings-range 0-1.2", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, 1.2)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Ratings 0 -> 0
    test("filter ratings-range 0-0", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, 0)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Ratings 0 -> -1
    test("filter ratings-range 0-(-1)", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 0, -1)
        expect(results.map(p => p.id)).toEqual([])
    });

    // TEST: Ratings -1 -> Number.MAX_SAFE_INTEGER
    test("filter ratings-range (-1)-max integer", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], -1, Number.MAX_SAFE_INTEGER)
        expect(results.map(p => p.id)).toEqual([1, 2, 3, 4, 5])
    });

    // TEST: Ratings -1 -> 3.5
    test("filter ratings-range (-1)-3.5", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], -1, 3.5)
        expect(results.map(p => p.id)).toEqual([4, 5])
    });

    // TEST: Ratings -1 -> 3.5
    test("filter ratings-range 3.5-3.5", () => {
        const products = mockProducts();
        const results = filterByRatingsRange([...products], 3.5, 3.5)
        expect(results.map(p => p.id)).toEqual([])
    });
});