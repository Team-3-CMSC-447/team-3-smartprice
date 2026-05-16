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

describe("Integration tests for sorting and filtering at the same time", () => {
    test("sort price-low-to-high + filter price range", () => {
        const products = mockProducts();
        const sort = filterByPriceLowToHigh([...products])
        const results = filterByPriceRange(sort, 0, 130)
        expect(results.map(p => p.latest_price)).toEqual([120.43]);
    });

    test("sort price-high-to-low + filter price range", () => {
        const products = mockProducts();
        const sort = filterByPriceHighToLow([...products])
        const results = filterByPriceRange(sort, 0, 700)
        expect(results.map(p => p.latest_price)).toEqual([539.29, 120.43]);
    });

    test("sort price-low-to-high + filter ratings range", () => {
        const products = mockProducts();
        const sort = filterByPriceLowToHigh([...products])
        const results = filterByRatingsRange(sort, 0, 4.5)
        expect(results.map(p => p.latest_price)).toEqual([120.43, 539.29, 1298.99, 10249.99]);
    });

    test("sort price-high-to-low + filter ratings range", () => {
        const products = mockProducts();
        const sort = filterByPriceHighToLow([...products])
        const results = filterByRatingsRange(sort, 0, 3.5)
        expect(results.map(p => p.latest_price)).toEqual([10249.99, 539.29]);
    });

    test("sort ratings-high-to-low + filter price range", () => {
        const products = mockProducts();
        const sort = filterByRatingsHighToLow([...products])
        const results = filterByPriceRange(sort, 0, 700)
        expect(results.map(p => p.latest_price)).toEqual([120.43, 539.29]);
    });

    test("sort ratings-best + filter price range", () => {
        const products = mockProducts();
        const sort = filterByRatingsBest([...products])
        const results = filterByPriceRange(sort, 0, 300)
        expect(results.map(p => p.latest_price)).toEqual([120.43]);
    });

    test("sort ratings-high-to-low + filter ratings range", () => {
        const products = mockProducts();
        const sort = filterByRatingsHighToLow([...products])
        const results = filterByRatingsRange(sort, 0, 3.5)
        expect(results.map(p => p.latest_price)).toEqual([539.29, 10249.99]);
    });

    test("sort ratings-best + filter ratings range", () => {
        const products = mockProducts();
        const sort = filterByRatingsBest([...products])
        const results = filterByRatingsRange(sort, 0, 4.5)
        expect(results.map(p => p.latest_price)).toEqual([1298.99, 120.43, 539.29, 10249.99]);
    });

    test("filter price range with invalid bounds", () => {
        const products = mockProducts();
        const sort = filterByPriceLowToHigh([...products]);
        const results = filterByPriceRange(sort, 500, 100);
        expect(results.map(p => p.latest_price)).toEqual([]);
    });

    test("ratings range includes exact value", () => {
        const products = mockProducts();
        const sort = filterByRatingsHighToLow([...products]);
        const results = filterByRatingsRange(sort, 4.5, 4.5);
        expect(results.map(p => p.review_score)).toEqual([4.5]);
    });

    test("filter does not change sort order", () => {
        const products = mockProducts();
        const sort = filterByPriceHighToLow([...products]);
        const results = filterByRatingsRange(sort, 0, 5);
        expect(results.map(p => p.latest_price)).toEqual(filterByPriceHighToLow([...products]).map(p => p.latest_price));
    });

    test("filter by price and ratings and price again", () => {
        const products = mockProducts();
        let results = filterByPriceRange(products, 0, 10000);
        results = filterByRatingsRange(results, 3, 5);
        results = filterByPriceLowToHigh(results);
        expect(results.map(p => p.id)).toEqual([1, 4, 2, 3]);
    });

    test("single product only", () => {
        const products = [mockProducts()[0]];
        let results = filterByRatingsBest(products);
        results = filterByPriceRange(results, 0, 200);
        expect(results.map(p => p.latest_price)).toEqual([120.43]);
    });
});