import { createProduct } from "@/libs/database/dao/products";
import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";
import { 
  addItemToUserCart, 
  getUserCart, 
  deleteItemFromUserCart, 
  isCartItemOwner,
  getCartItemCount 
} from "@/libs/database/dao/carts";

afterEach(() => {
  clearDatabaseData();
});

describe("Cart API Integration Tests", () => {
  
  describe("POST /api/cart - Add item to cart", () => {
    test("POST adds product to user cart successfully", () => {
      const user = createUser(
        "test@example.com",
        "testuser",
        "password123",
        "Test User"
      );
      expect(user).not.toBeNull();

      const product = createProduct(
        "Test Product",
        "TestStore",
        "test-sku",
        "sku",
        4.5,
        10,
        "https://example.com/product",
        "https://example.com/product.jpg"
      );
      expect(product).not.toBeNull();

      const cartItemId = addItemToUserCart(user!.id, product!);
      expect(cartItemId).not.toBeNull();

      const cart = getUserCart(user!.id);
      expect(cart).not.toBeNull();
      expect(cart!.items).toHaveLength(1);
      expect(cart!.items[0].product_id).toBe(product);
    });

    test("POST allows duplicate products in cart", () => {
      const user = createUser(
        "test2@example.com",
        "testuser2",
        "password123",
        "Test User 2"
      );
      expect(user).not.toBeNull();

      const product = createProduct(
        "Duplicate Product",
        "TestStore",
        "dup-sku",
        "sku",
        5.0,
        20,
        "https://example.com/dup",
        "https://example.com/dup.jpg"
      );
      expect(product).not.toBeNull();

      const cartItem1 = addItemToUserCart(user!.id, product!);
      const cartItem2 = addItemToUserCart(user!.id, product!);

      expect(cartItem1).not.toBeNull();
      expect(cartItem2).not.toBeNull();
      expect(cartItem1).not.toBe(cartItem2);

      const cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(2);
    });

    test("POST with invalid/non-existent product should not add to cart", () => {
      const user = createUser(
        "test3@example.com",
        "testuser3",
        "password123",
        "Test User 3"
      );
      expect(user).not.toBeNull();

      const invalidProductId = 99999;
      
      const result = addItemToUserCart(user!.id, invalidProductId);
      
      const cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(0);
    });
  });

  describe("DELETE /api/cart - Remove item from cart", () => {
    test("DELETE removes specific item from cart", () => {
      const user = createUser(
        "delete@example.com",
        "deleteuser",
        "password123",
        "Delete User"
      );
      expect(user).not.toBeNull();

      const product1 = createProduct(
        "Product 1",
        "Store",
        "p1",
        "sku",
        10,
        5,
        "https://example.com/p1",
        "https://example.com/p1.jpg"
      );
      const product2 = createProduct(
        "Product 2",
        "Store",
        "p2",
        "sku",
        20,
        10,
        "https://example.com/p2",
        "https://example.com/p2.jpg"
      );

      const item1 = addItemToUserCart(user!.id, product1!);
      const item2 = addItemToUserCart(user!.id, product2!);

      expect(item1).not.toBeNull();
      expect(item2).not.toBeNull();

      deleteItemFromUserCart(item1!);

      const cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(1);
      expect(cart!.items[0].id).toBe(item2);
    });

    test("DELETE validates ownership before removing item", () => {
      const user1 = createUser(
        "owner@example.com",
        "owner",
        "password",
        "Owner"
      );
      const user2 = createUser(
        "attacker@example.com",
        "attacker",
        "password",
        "Attacker"
      );

      const product = createProduct(
        "Shared Product",
        "Store",
        "shared",
        "sku",
        15,
        8,
        "https://example.com/shared",
        "https://example.com/shared.jpg"
      );

      const cartItem = addItemToUserCart(user1!.id, product!);
      expect(cartItem).not.toBeNull();

      const isOwner = isCartItemOwner(cartItem!, user1!.id);
      expect(isOwner).toBe(true);

      const isNotOwner = isCartItemOwner(cartItem!, user2!.id);
      expect(isNotOwner).toBe(false);
    });
  });

  describe("GET /api/cart - Retrieve user cart", () => {
    test("GET retrieves user cart with items", () => {
      const user = createUser(
        "getter@example.com",
        "getter",
        "password123",
        "Getter User"
      );
      expect(user).not.toBeNull();

      const product1 = createProduct(
        "Item A",
        "ShopA",
        "a1",
        "sku",
        25,
        12,
        "https://example.com/a",
        "https://example.com/a.jpg"
      );
      const product2 = createProduct(
        "Item B",
        "ShopB",
        "b1",
        "sku",
        30,
        15,
        "https://example.com/b",
        "https://example.com/b.jpg"
      );

      addItemToUserCart(user!.id, product1!);
      addItemToUserCart(user!.id, product2!);

      const cart = getUserCart(user!.id);
      expect(cart).not.toBeNull();
      expect(cart!.items).toHaveLength(2);
      expect(cart!.items.map(i => i.product_id)).toContain(product1);
      expect(cart!.items.map(i => i.product_id)).toContain(product2);
    });

    test("GET returns empty cart for user with no items", () => {
      const user = createUser(
        "empty@example.com",
        "empty",
        "password123",
        "Empty User"
      );
      expect(user).not.toBeNull();

      const cart = getUserCart(user!.id);
      expect(cart).not.toBeNull();
      expect(cart!.items).toHaveLength(0);
    });

    test("GET returns cart items in created_at DESC order", async () => {
      const user = createUser(
        "ordered@example.com",
        "ordered",
        "password123",
        "Ordered User"
      );

      const p1 = createProduct("First", "S", "f", "sku", 1, 1, "l", "t");
      const p2 = createProduct("Second", "S", "s", "sku", 2, 1, "l", "t");
      const p3 = createProduct("Third", "S", "t", "sku", 3, 1, "l", "t");

      addItemToUserCart(user!.id, p1!);
      await new Promise(r => setTimeout(r, 100));
      addItemToUserCart(user!.id, p2!);
      await new Promise(r => setTimeout(r, 100));
      addItemToUserCart(user!.id, p3!);

      const cart = getUserCart(user!.id);
      const productIds = cart!.items.map(i => i.product_id);
      
      expect(productIds[0]).toBe(p3);
      expect(productIds[1]).toBe(p2);
      expect(productIds[2]).toBe(p1);
    });
  });

  describe("Cart helper functions", () => {
    test("getCartItemCount returns correct number of items", () => {
      const user = createUser(
        "counter@example.com",
        "counter",
        "password",
        "Counter"
      );

      const p1 = createProduct("A", "S", "a", "sku", 1, 1, "l", "t");
      const p2 = createProduct("B", "S", "b", "sku", 1, 1, "l", "t");

      expect(getCartItemCount(user!.id)).toBe(0);

      addItemToUserCart(user!.id, p1!);
      expect(getCartItemCount(user!.id)).toBe(1);

      addItemToUserCart(user!.id, p2!);
      expect(getCartItemCount(user!.id)).toBe(2);
    });

    test("isCartItemOwner validates cart item ownership", () => {
      const user1 = createUser("u1@test.com", "u1", "p", "U1");
      const user2 = createUser("u2@test.com", "u2", "p", "U2");

      const product = createProduct("P", "S", "p", "sku", 1, 1, "l", "t");

      const cartItem = addItemToUserCart(user1!.id, product!);

      expect(isCartItemOwner(cartItem!, user1!.id)).toBe(true);
      expect(isCartItemOwner(cartItem!, user2!.id)).toBe(false);
    });
  });
});
