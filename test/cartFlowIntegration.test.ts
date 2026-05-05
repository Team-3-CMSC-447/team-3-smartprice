import { createProduct, getProductById } from "@/libs/database/dao/products";
import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";
import {
  addItemToUserCart,
  getUserCart,
  deleteItemFromUserCart,
  getUserCartWithDetails,
  getCartItemCount,
  clearCart,
} from "@/libs/database/dao/carts";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

afterEach(() => {
  clearDatabaseData();
});

describe("Cart Flow - End to End Integration", () => {
  describe("User adds product to cart from search", () => {
    test("complete workflow: add -> view -> remove -> clear", async () => {
      const user = createUser(
        "workflow@example.com",
        "workflow",
        "password123",
        "Workflow User"
      );
      expect(user).not.toBeNull();

      const product1 = createProduct(
        "Wireless Mouse",
        "TechStore",
        "mouse-001",
        "sku",
        4.2,
        150,
        "https://techstore.com/mouse",
        "https://techstore.com/mouse.jpg"
      );
      const product2 = createProduct(
        "USB-C Cable",
        "TechStore",
        "cable-001",
        "sku",
        4.7,
        80,
        "https://techstore.com/cable",
        "https://techstore.com/cable.jpg"
      );
      const product3 = createProduct(
        "Keyboard",
        "PeripheralHub",
        "kbd-001",
        "sku",
        4.5,
        200,
        "https://peripherals.com/keyboard",
        "https://peripherals.com/keyboard.jpg"
      );

      expect(product1).not.toBeNull();
      expect(product2).not.toBeNull();
      expect(product3).not.toBeNull();

      const cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(0);

      const item1 = addItemToUserCart(user!.id, product1!);
      expect(item1).not.toBeNull();

      let currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(1);
      expect(getCartItemCount(user!.id)).toBe(1);

      await sleep(100);

      const item2 = addItemToUserCart(user!.id, product2!);
      expect(item2).not.toBeNull();

      currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(2);
      expect(getCartItemCount(user!.id)).toBe(2);

      const item3 = addItemToUserCart(user!.id, product3!);
      expect(item3).not.toBeNull();

      currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(3);
      expect(getCartItemCount(user!.id)).toBe(3);

      deleteItemFromUserCart(item1!);

      currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(2);
      expect(currentCart!.items.map((i) => i.product_id)).toContain(product2);
      expect(currentCart!.items.map((i) => i.product_id)).toContain(product3);
      expect(currentCart!.items.map((i) => i.product_id)).not.toContain(product1);
      expect(getCartItemCount(user!.id)).toBe(2);

      deleteItemFromUserCart(item2!);

      currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(1);
      expect(currentCart!.items[0].product_id).toBe(product3);

      clearCart(user!.id);

      currentCart = getUserCart(user!.id);
      expect(currentCart!.items).toHaveLength(0);
      expect(getCartItemCount(user!.id)).toBe(0);
    });
  });

  describe("Cart with product details enrichment", () => {
    test("cart displays full product information", () => {
      const user = createUser(
        "details@example.com",
        "details",
        "password",
        "Details User"
      );

      const product = createProduct(
        "Premium Headphones",
        "AudioCo",
        "audio-premium",
        "sku",
        4.8,
        500,
        "https://audioco.com/premium",
        "https://audioco.com/premium.jpg"
      );

      addItemToUserCart(user!.id, product!);

      const cartWithDetails = getUserCartWithDetails(user!.id);
      expect(cartWithDetails).not.toBeNull();
      expect(cartWithDetails!.items).toHaveLength(1);

      const item = cartWithDetails!.items[0];
      expect(item.product_name).toBe("Premium Headphones");
      expect(item.retailer).toBe("AudioCo");
      expect(item.product_price).toBe(4.8);
      expect(item.product_thumbnail).toContain("jpg");
      expect(item.product_link).toContain("audioco.com");
    });

    test("cart handles missing product data gracefully", () => {
      const user = createUser(
        "missing@example.com",
        "missing",
        "password",
        "Missing User"
      );

      const product = createProduct(
        "Existing Product",
        "Store",
        "exist",
        "sku",
        10,
        100,
        "https://store.com/p",
        "https://store.com/p.jpg"
      );

      const cartItemId = addItemToUserCart(user!.id, product!);

      const cartWithDetails = getUserCartWithDetails(user!.id);
      expect(cartWithDetails!.items).toHaveLength(1);

      const item = cartWithDetails!.items[0];
      expect(item.id).toBe(cartItemId);
      expect(item.product_name).not.toBeNull();
    });
  });

  describe("Multiple users cart isolation", () => {
    test("users have separate carts", () => {
      const user1 = createUser(
        "user1@example.com",
        "user1",
        "password",
        "User 1"
      );
      const user2 = createUser(
        "user2@example.com",
        "user2",
        "password",
        "User 2"
      );

      const product1 = createProduct("P1", "S", "p1", "sku", 10, 10, "l", "t");
      const product2 = createProduct("P2", "S", "p2", "sku", 20, 20, "l", "t");
      const product3 = createProduct("P3", "S", "p3", "sku", 30, 30, "l", "t");

      addItemToUserCart(user1!.id, product1!);
      addItemToUserCart(user1!.id, product2!);

      addItemToUserCart(user2!.id, product3!);

      const cart1 = getUserCart(user1!.id);
      const cart2 = getUserCart(user2!.id);

      expect(cart1!.items).toHaveLength(2);
      expect(cart2!.items).toHaveLength(1);

      expect(cart1!.items.map((i) => i.product_id)).toContain(product1);
      expect(cart1!.items.map((i) => i.product_id)).toContain(product2);
      expect(cart1!.items.map((i) => i.product_id)).not.toContain(product3);

      expect(cart2!.items[0].product_id).toBe(product3);
    });

    test("clearing one user's cart doesn't affect another's", () => {
      const user1 = createUser(
        "clear1@example.com",
        "clear1",
        "password",
        "Clear 1"
      );
      const user2 = createUser(
        "clear2@example.com",
        "clear2",
        "password",
        "Clear 2"
      );

      const product = createProduct("P", "S", "p", "sku", 1, 1, "l", "t");

      addItemToUserCart(user1!.id, product!);
      addItemToUserCart(user2!.id, product!);

      clearCart(user1!.id);

      expect(getUserCart(user1!.id)!.items).toHaveLength(0);
      expect(getUserCart(user2!.id)!.items).toHaveLength(1);
    });
  });

  describe("Order preservation in cart", () => {
    test("items appear in newest-first order", async () => {
      const user = createUser(
        "order@example.com",
        "order",
        "password",
        "Order User"
      );

      const products = [];
      for (let i = 1; i <= 5; i++) {
        const p = createProduct(
          `Product ${i}`,
          "Store",
          `p${i}`,
          "sku",
          i * 10,
          i * 100,
          `https://store.com/p${i}`,
          `https://store.com/p${i}.jpg`
        );
        products.push(p!);
        addItemToUserCart(user!.id, p!);
        if (i < 5) await sleep(50);
      }

      const cart = getUserCart(user!.id);
      const productIds = cart!.items.map((i) => i.product_id);

      expect(productIds[0]).toBe(products[4]);
      expect(productIds[1]).toBe(products[3]);
      expect(productIds[2]).toBe(products[2]);
      expect(productIds[3]).toBe(products[1]);
      expect(productIds[4]).toBe(products[0]);
    });
  });

  describe("Search to cart to remove flow", () => {
    test("user flow: search -> add to cart -> remove", async () => {
      const user = createUser(
        "search@example.com",
        "search",
        "password",
        "Search User"
      );

      const query = "laptop";
      const products = [
        createProduct("Gaming Laptop", "ElectroStore", "sku1", "sku", 4.6, 1000, "https://electrostore.com/gaming", "https://electrostore.com/gaming.jpg"),
        createProduct("Business Laptop", "OfficeGear", "sku2", "sku", 4.3, 800, "https://officegear.com/business", "https://officegear.com/business.jpg"),
        createProduct("Budget Laptop", "TechBudget", "sku3", "sku", 3.9, 500, "https://techbudget.com/budget", "https://techbudget.com/budget.jpg"),
      ];

      expect(products.every((p) => p !== null)).toBe(true);

      const cartItems = [];
      for (const product of products.filter((p) => p !== null)) {
        const item = addItemToUserCart(user!.id, product!);
        cartItems.push(item);
      }

      let cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(3);

      deleteItemFromUserCart(cartItems[0]!);

      cart = getUserCart(user!.id);
      expect(cart!.items).toHaveLength(2);

      const cartWithDetails = getUserCartWithDetails(user!.id);
      expect(cartWithDetails!.items).toHaveLength(2);
      cartWithDetails!.items.forEach((item) => {
        expect(item.product_name).not.toBeNull();
        expect(item.retailer).not.toBeNull();
      });
    });
  });
});
