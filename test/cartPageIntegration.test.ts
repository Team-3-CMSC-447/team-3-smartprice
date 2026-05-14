import {
  addItemToUserCart,
  clearCart,
  deleteItemFromUserCart,
  getUserCart,
} from "@/libs/database/dao/carts";
import { createProduct, getProductById } from "@/libs/database/dao/products";
import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Mimics what a UI would build: cart rows + product name/retailer for each line.
function buildCartPageRows(userId: number) {
  const cart = getUserCart(userId);
  if (!cart) return null;
  return cart.items.map((item) => {
    const product = getProductById(item.product_id);
    return {
      cartItemId: item.id,
      productId: item.product_id,
      name: product?.name ?? null,
      retailer: product?.retailer ?? null,
    };
  });
}

// Reset DB between tests so each case starts from a clean schema.
afterEach(() => {
  clearDatabaseData();
});

describe("Cart page data", () => {
  // Test 1: Fresh user has no cart lines (empty list).
  test("new user sees an empty cart", () => {
    const user = createUser(
      "cart@example.com",
      "cartuser",
      "password123",
      "Cart User",
    );
    expect(user).not.toBeNull();

    const cart = getUserCart(user!.id);
    expect(cart).not.toBeNull();
    expect(cart!.items).toEqual([]);
  });

  // Test 2: getUserCart orders by created_at DESC — newest line should render first.
  test("line items appear newest-first", async () => {
    const user = createUser(
      "cart2@example.com",
      "cartuser2",
      "password123",
      "Cart User 2",
    );
    expect(user).not.toBeNull();

    const productA = createProduct(
      "Widget A",
      "Store",
      "code-a",
      "upc",
      4.5,
      10,
      "https://example.com/a",
      "https://example.com/a.jpg",
    );
    const productB = createProduct(
      "Widget B",
      "Store",
      "code-b",
      "upc",
      4.2,
      5,
      "https://example.com/b",
      "https://example.com/b.jpg",
    );
    expect(productA).not.toBeNull();
    expect(productB).not.toBeNull();

    expect(addItemToUserCart(user!.id, productA!)).not.toBeNull();
    await sleep(1100);
    expect(addItemToUserCart(user!.id, productB!)).not.toBeNull();

    const cart = getUserCart(user!.id);
    expect(cart!.items.map((i) => i.product_id)).toEqual([productB, productA]);
  });

  // Test 3: Page loads product via getProductById for each cart item.
  test("page can resolve each line to product name and retailer", async () => {
    const user = createUser(
      "cart3@example.com",
      "cartuser3",
      "password123",
      "Cart User 3",
    );
    expect(user).not.toBeNull();

    const pid = createProduct(
      "Noise-cancelling headphones",
      "TechMart",
      "sku-99",
      "sku",
      4.8,
      200,
      "https://example.com/p",
      "https://example.com/p.jpg",
    );
    expect(pid).not.toBeNull();
    addItemToUserCart(user!.id, pid!);

    const rows = buildCartPageRows(user!.id);
    expect(rows).toEqual([
      {
        cartItemId: expect.any(Number),
        productId: pid,
        name: "Noise-cancelling headphones",
        retailer: "TechMart",
      },
    ]);
  });

  // Test 4: deleteItemFromUserCart removes one row; remaining lines are what the UI would list.
  test("removing a line updates what the page would show", () => {
    const user = createUser(
      "cart4@example.com",
      "cartuser4",
      "password123",
      "Cart User 4",
    );
    expect(user).not.toBeNull();

    const pid1 = createProduct("One", "R", "1", "upc", 5, 1, "l", "t");
    const pid2 = createProduct("Two", "R", "2", "upc", 5, 1, "l", "t");
    expect(pid1).not.toBeNull();
    expect(pid2).not.toBeNull();

    const line1 = addItemToUserCart(user!.id, pid1!);
    expect(addItemToUserCart(user!.id, pid2!)).not.toBeNull();
    expect(line1).not.toBeNull();

    deleteItemFromUserCart(line1!.cartItemId);

    const names = buildCartPageRows(user!.id)!.map((r) => r.name);
    expect(names).toEqual(["Two"]);
  });

  // Test 5: clearCart removes all lines for the user
  test("clear cart leaves nothing to render", () => {
    const user = createUser(
      "cart5@example.com",
      "cartuser5",
      "password123",
      "Cart User 5",
    );
    expect(user).not.toBeNull();

    const pid = createProduct("X", "R", "x", "upc", 5, 1, "l", "t");
    expect(pid).not.toBeNull();
    addItemToUserCart(user!.id, pid!);

    clearCart(user!.id);

    expect(getUserCart(user!.id)!.items).toEqual([]);
    expect(buildCartPageRows(user!.id)).toEqual([]);
  });

  // Test 6: duplicate adds for the same product are ignored (one cart line).
  test("adding the same product twice keeps a single line", () => {
    const user = createUser(
      "cart6@example.com",
      "cartuser6",
      "password123",
      "Cart User 6",
    );
    expect(user).not.toBeNull();

    const pid = createProduct("Same", "R", "dup", "upc", 5, 1, "l", "t");
    expect(pid).not.toBeNull();

    const first = addItemToUserCart(user!.id, pid!);
    const second = addItemToUserCart(user!.id, pid!);
    expect(first).not.toBeNull();
    expect(second?.cartItemId).toBe(first?.cartItemId);
    expect(second?.alreadyInCart).toBe(true);

    const cart = getUserCart(user!.id);
    expect(cart!.items).toHaveLength(1);
    expect(cart!.items[0].product_id).toBe(pid);
  });
});
