// import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ProductAndLatestPrice } from "@/libs/api/search";

// your existing mock data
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

const missingLinkProducts = () => [
    {
        id: 6,
        name: "TV F",
        latest_price: 159.99,
        review_score: 3.5,
        reviews: 154,
        retailer: "Store",
        product_code: "F1",
        product_code_type: "sku",
        product_link: undefined,
        thumbnail_url: "https://example.com/f.jpg",
        created_at: "2026-01-06",
    },
    {
        id: 7,
        name: "TV G",
        latest_price: 299.99,
        review_score: 4.1,
        reviews: 87,
        retailer: "Store",
        product_code: "G1",
        product_code_type: "sku",
        product_link: undefined,
        thumbnail_url: "https://example.com/g.jpg",
        created_at: "2026-01-07",
    },
    {
        id: 8,
        name: "TV H",
        latest_price: 499.99,
        review_score: 2.9,
        reviews: 42,
        retailer: "Store",
        product_code: "H1",
        product_code_type: "sku",
        product_link: undefined,
        thumbnail_url: "https://example.com/h.jpg",
        created_at: "2026-01-08",
    },
];

// Returns a mock HMTL of the products
function ProductToHTML({ products }: any) {
  return (
    <div>
      {products.map((p: any) => (
        <div key={p.id}>
          <a href={p.product_link}>View From Original Website</a>
        </div>
      ))}
    </div>
  );
}

describe("Product link integration test", () => {
  test("shows correct product links", () => {
    const products = mockProducts();
    render(<ProductToHTML products={products} />);
    const links = screen.getAllByText("View From Original Website");

    expect(links[0]).toHaveAttribute("href", "https://example.com/a");
    expect(links[1]).toHaveAttribute("href", "https://example.com/b");
    expect(links[2]).toHaveAttribute("href", "https://example.com/c");
    expect(links[3]).toHaveAttribute("href", "https://example.com/d");
    expect(links[4]).toHaveAttribute("href", "https://example.com/e");
  });

  test("shows nothing when product list is empty", () => {
    const emptyProducts: ProductAndLatestPrice[] = [];
    render(<ProductToHTML products={emptyProducts} />);
    
    expect(screen.queryByText("View From Original Website")).not.toBeInTheDocument();
  });

  test("missing product links", () => {
    const products = missingLinkProducts();
    render(<ProductToHTML products={products} />);
    const links = screen.getAllByText("View From Original Website")
    
    expect(links[0].getAttribute("href")).toBeNull();
    expect(links[1].getAttribute("href")).toBeNull();
    expect(links[2].getAttribute("href")).toBeNull();
  });
});