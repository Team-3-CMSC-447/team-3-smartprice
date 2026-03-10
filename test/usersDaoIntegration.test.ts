import { createUser, getUserById } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

// After each test, reset the database without destroying schema
afterEach(() => {
  clearDatabaseData();
});

// User DAO tests
describe("Users DAO Tests", () => {

  // Test 1: Creates a valid user, then tries getting it and ensures values match.
  test("create a user, then get it", () => {
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();
    // fetch the user again from db
    const fetchedUser = getUserById(user?.id!);
    // confirm Users are identical
    expect(user).toEqual(fetchedUser);
  });

});
