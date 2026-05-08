/**
 * This is the user DAO (Data Accessor Object) abstraction which provides types and convenience methods
 * for representing users as objects. These methods will then perform SQL operations that do stuff.
 */

import { db } from "../database";
import bcrypt from "bcrypt";

/**
 * A representation of a User.
 * Note that this doesn't contain the password hash for security reasons!
 */
export interface User {
  id: number;
  email: string;
  username: string;
  name: string;
  created_at: string;
  updated_at: string;
}

// Used during hashing
const SALT_ROUNDS = 12;

/**
 * Creates a new user account, and hashes the password automatically.
 * Assumes all input is sanitized!
 * @param email The email address.
 * @param username The username.
 * @param password The password, in plaintext.
 * @returns The user object, if successful.
 */
export function createUser(email: string, username: string, password: string, name: string): User | null {
  const passwordHash = bcrypt.hashSync(password, SALT_ROUNDS);
  const stmt = db.prepare(`INSERT INTO users (email, username, password_hash, name) VALUES (?, ?, ?, ?)`);
  const result = stmt.run(email, username, passwordHash, name);
  if(!result) return null;
  return getUserById(result.lastInsertRowid as number);
}

/**
 * Creates a new user account via OAuth (no password).
 * Username is derived from the email address.
 * @returns The user object, if successful.
 */
export function createOAuthUser(email: string, name: string, provider: string, oauthId: string): User | null {
  const username = email;
  const stmt = db.prepare(
    `INSERT INTO users (email, username, name, oauth_provider, oauth_id) VALUES (?, ?, ?, ?, ?)`
  );
  const result = stmt.run(email, username, name, provider, oauthId);
  if(!result) return null;
  return getUserById(result.lastInsertRowid as number);
}

/** Gets a user by their OAuth provider and ID. */
export function getUserByOAuthId(provider: string, oauthId: string): User | null {
  const stmt = db.prepare(`SELECT * FROM users WHERE oauth_provider = ? AND oauth_id = ?`);
  const result = stmt.get(provider, oauthId);
  if(!result) return null;
  return result as User;
}

/** Gets a user by their username. */
export function getUserByUsername(username: string): User | null {
  const stmt = db.prepare(`SELECT * FROM users WHERE username = ?`);
  const result = stmt.get(username);
  if(!result) return null;
  return result as User;
}

/**
 * @param username The username.
 * @param plainPassword The password attempt, in plaintext.
 * @returns True if the password matches saved password. False otherwise.
 */
export function verifyUsernamePassword(username: string, plainPassword: string): boolean {
  const stmt = db.prepare(`SELECT * FROM users WHERE username = ?`);
  const row = stmt.get(username) as any;
  if (!row || !row.password_hash) return false;
  return bcrypt.compareSync(plainPassword, row.password_hash);
}

/** Gets a user by their user ID */
export function getUserById(id: number): User | null {
  const stmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
  const result = stmt.get(id);
  if(!result) return null;
  return result as User;
}

/** Deletes a user by their user ID */
export function deleteUserById(id: number): void {
  db.prepare(`DELETE FROM users WHERE id = ?`).run(id);
}