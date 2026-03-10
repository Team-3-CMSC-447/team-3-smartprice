import { createUser } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

// After each test, reset the database without destroying schema
afterEach(() => {
  clearDatabaseData();
});

describe("Carts DAO Tests", () => {

  // Test 1:
  test("", () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

  });

});
