import { addItemToUserCart, CartItem, clearCart, deleteItemFromUserCart, getUserCart } from "@/libs/database/dao/carts";
import { createProduct } from "@/libs/database/dao/products";
import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

// After each test, reset the database without destroying schema
afterEach(() => {
  clearDatabaseData();
});

describe("Carts DAO Tests", () => {

  const name = "iPhone 16";
  const retailer = "Apple";
  const productCode = "1";
  const productCodeType = "upc";

  // Test 1: Add multiple items to cart, get the cart, ensure it contains items
  test("add items to cart, fetch the cart, compare them", async () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // create the products and add them to cart. each has their own code
    const productId = createProduct(name, retailer, "1", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();
    expect(addItemToUserCart(user?.id!, productId!)).not.toBeNull();

    // wait before adding another item, since ordering is time-sensitive
    await sleep(1000);

    const productId2 = createProduct(name, retailer, "2", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId2).not.toBeNull();
    expect(addItemToUserCart(user?.id!, productId2!)).not.toBeNull();

    // fetch the cart
    const cart = getUserCart(user?.id!);
    expect(cart).not.toBeNull();

    // confirm the cart contains the items, and in order (newest->oldest)
    const expectedProductIds = [productId2, productId];
    cart?.items!.forEach((cartItem: CartItem, index: number)=>{
      // the cart item should match its expected product id
      expect(cartItem.product_id).toEqual(expectedProductIds[index]);
    });
  });

  // Test 2: Add items to a cart, then delete one and confirm its deleted
  test("add items to cart, delete one, confirm its deleted", async () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // create the products and add them to cart. each has their own code
    // ignore time ordering for this test, so no sleeps
    const productId = createProduct(name, retailer, "1", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();
    const cartItemToDeleteId = addItemToUserCart(
      user?.id!,
      productId!,
    )!.cartItemId;
    expect(cartItemToDeleteId).not.toBeNull();

    const productId2 = createProduct(name, retailer, "2", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId2).not.toBeNull();
    expect(addItemToUserCart(user?.id!, productId2!)).not.toBeNull();

    // delete the first cart item from cart
    deleteItemFromUserCart(cartItemToDeleteId!);

    // fetch the cart
    const cart = getUserCart(user?.id!);
    // cart should have 1 item
    expect(cart?.items!.length).toEqual(1);
    // ensure the only item in cart is the second product
    expect(cart?.items![0].product_id).toEqual(productId2);
  });

  // Test 3: Add items to cart, clear cart, confirm its deleted
  test("add multiple items to cart, clear cart, confirm its deleted", async () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // create the products and add them to cart. each has their own code
    // ignore time ordering for this test, so no sleeps
    const productId = createProduct(name, retailer, "1", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId).not.toBeNull();
    expect(addItemToUserCart(user?.id!, productId!)).not.toBeNull();

    const productId2 = createProduct(name, retailer, "2", productCodeType, 5, 100, "a product link", "a thumbnail");
    expect(productId2).not.toBeNull();
    expect(addItemToUserCart(user?.id!, productId2!)).not.toBeNull();

    // clear the cart
    clearCart(user?.id!);

    // fetch the cart, which should contain an empty array for items
    const cart = getUserCart(user?.id!);
    expect(cart?.items).toEqual([]);

  });

});

// A simple sleep function to wait between operations
function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}