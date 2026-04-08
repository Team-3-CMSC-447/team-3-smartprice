import { addPriceHistoryEntryForProduct, createProduct, deletePriceHistoryEntry, deleteProductById, getCompleteProductPriceHistory, getProductAndPriceById, getProductById, getProductByProductCode, ProductPriceEntry } from "@/libs/database/dao/products";
import { clearDatabaseData } from "@/libs/database/database";

// After each test, reset the database without destroying schema
afterEach(() => {
  clearDatabaseData();
});

describe("Products DAO Tests", () => {

  const name = "iPhone 16";
  const retailer = "Apple";
  const productCode = "123456";
  const productCodeType = "upc";

  // Test 1: Creates a new product, fetches it and compares values
  test("create a product, then get and compare it.", () => {
    // create the product
    const productId = createProduct(name, retailer, productCode, productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();

    // fetch the product by ID
    const fetchedByIdProduct = getProductById(productId!);
    expect(fetchedByIdProduct).not.toBeNull();

    // fetch the product by product code & type
    const fetchedByCodeProduct = getProductByProductCode(productCode, productCodeType);
    expect(fetchedByCodeProduct).not.toBeNull();

    // compare the products against each other
    expect(fetchedByIdProduct).toEqual(fetchedByCodeProduct);

    // finally, compare one of them against the original data
    expect(fetchedByIdProduct?.name).toEqual(name);
    expect(fetchedByIdProduct?.retailer).toEqual(retailer);
    expect(fetchedByIdProduct?.product_code).toEqual(productCode);
    expect(fetchedByIdProduct?.product_code_type).toEqual(productCodeType);
  });

  // Test 2: Creates a product, then deletes it and ensures it cant be retrieved
  test("create a product, deletes it, then ensures it doesnt exist", () => {
    // create the product
    const productId = createProduct(name, retailer, productCode, productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();

    // fetch the product - should work
    expect(getProductById(productId!)).not.toBeNull();
    expect(getProductByProductCode(productCode, productCodeType)).not.toBeNull();

    // delete the product
    deleteProductById(productId!);

    // fetch the product - should fail
    expect(getProductById(productId!)).toBeNull();
    expect(getProductByProductCode(productCode, productCodeType)).toBeNull();
  });

  // Test 3: Creates a product, adds a few price history points, then ensures they're returned
  test("create a product, adds price history points, fetches price history and compares", () => {
    // create the product
    const productId = createProduct(name, retailer, productCode, productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();

    // Add a bunch of price points, assume the array is oldest -> newest
    const pricePoints: number[] = [1000.0, 1030.0, 990.0, 1015.0, 1100.0, 1080.0];
    pricePoints.forEach((price) => {
      expect(addPriceHistoryEntryForProduct(productId!,price)).not.toBeNull;
    })

    // Get the price history as an array
    const fetchedPrices = getCompleteProductPriceHistory(productId!);
    expect(fetchedPrices).not.toBeNull;

    // Compare returned price history to the array (same ordering)
    fetchedPrices?.forEach((priceEntry: ProductPriceEntry, index: number) => {
      expect(priceEntry.price).toEqual(pricePoints[index]);
    });

  });

  // Test 4: Creates a product, adds a price history points, deletes it, ensures its gone
  test("create a product, adds price, deletes price, ensures its removed", () => {
    // create the product
    const productId = createProduct(name, retailer, productCode, productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();

    // Add a price point
    const priceEntryId = addPriceHistoryEntryForProduct(productId!, 100.0);
    expect(priceEntryId).not.toBeNull;

    // delete the price
    deletePriceHistoryEntry(priceEntryId!);

    // Ensure the price point was deleted. History should be an empty set
    const fetchedPrices = getCompleteProductPriceHistory(productId!);
    expect(fetchedPrices).toEqual([]);

  });

  // Test 5: Gets price data for a non-existent product
  test("fetch price history of an invalid product", () => {
    // An invalid request should return null rather than empty set.
    const fetchedPrices = getCompleteProductPriceHistory(12345);
    expect(fetchedPrices).toBeNull;
  });

  // Test 6: Creates a product, adds a price history points, tries getting Product and Latest price
  test("create a product, adds price, deletes price, ensures its removed", () => {
    // create the product
    const productId = createProduct(name, retailer, productCode, productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();

    // Add a price point
    const price = 100.0;
    const priceEntryId = addPriceHistoryEntryForProduct(productId!, price);
    expect(priceEntryId).not.toBeNull;

    const productAndPrice = getProductAndPriceById(productId!);
    expect(productAndPrice?.name).toEqual(name);
    expect(productAndPrice?.retailer).toEqual(retailer);
    expect(productAndPrice?.product_code).toEqual(productCode);
    expect(productAndPrice?.latest_price).toEqual(price);
  });

});
