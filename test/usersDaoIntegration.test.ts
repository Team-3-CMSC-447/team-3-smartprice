import { createUser, deleteUserById, getUserById, getUserByUsername, verifyUsernamePassword } from "@/libs/database/dao/users";
import { clearDatabaseData } from "@/libs/database/database";

// After each test, reset the database without destroying schema
afterEach(() => {
  clearDatabaseData();
});

// User DAO tests
describe("Users DAO Tests", () => {

  // Test 1: Creates a valid user, then tries getting it and ensures values match.
  test("create a user, then get and compare it", () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // fetch the user again from db
    const fetchedUser = getUserById(user?.id!);
    expect(fetchedUser).not.toBeNull();

    // confirm Users are identical
    expect(user).toEqual(fetchedUser);

  });

  // Test 2: Creates a user, then tries getting it by username and ensures values match
  test("create a user, then get by username and compare it", () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // fetch the user again from db, by username
    const fetchedUser = getUserByUsername("johndoe");
    expect(fetchedUser).not.toBeNull();

    // confirm Users are identical
    expect(user).toEqual(fetchedUser);
  });

  // Test 3: Creates a user, then tries verifying the password against hash
  test("create a user, then verifies the password and incorrect attempts", () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // the correct password should be true
    expect(verifyUsernamePassword("johndoe", "super_secret_password")).toEqual(true);
    // wrong attempts should fail
    expect(verifyUsernamePassword("johndoe", "wrong_password")).toEqual(false);
    // passwords should be case sensitive
    expect(verifyUsernamePassword("johndoe", "Super_Secret_Password")).toEqual(false);
    // passwords should care about the whole string
    expect(verifyUsernamePassword("johndoe", "super_secret_password_123456")).toEqual(false);
  });

  // Test 4: Deletes a user, then confirms it cant be gotten again
  test("create a user, deletes it, confirms it cant be retrieved again", () => {
    // create the user
    const user = createUser("johndoe@gmail.com", "johndoe", "super_secret_password", "John Doe");
    expect(user).not.toBeNull();

    // confirm the user can be gotten
    expect(getUserById(user?.id!)).not.toBeNull;
    expect(getUserByUsername("johndoe")).not.toBeNull;

    // delete the user
    deleteUserById(user?.id!);

    // check if the user is returned by any getter
    expect(getUserById(user?.id!)).toBeNull;
    expect(getUserByUsername("johndoe")).toBeNull;
  });

});
