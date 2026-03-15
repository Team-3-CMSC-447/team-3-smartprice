/* Create a user that includes a username, password. Id is generated automatically when the user is created. Find a user by their username. If it finds a user, 
it returns the user object; otherwise, it returns null.*/

import { Database } from 'sqlite3';

export interface User {
  id?: number;
  username: string;
  passwordHash: string;
}

export async function createUser(db: Database, user: User): Promise<number> {
  const stmt = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
  return new Promise((resolve, reject) => {
    stmt.run(user.username, user.passwordHash, function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
}

export async function findByUsername(db: Database, username: string): Promise<User | null> {
  return new Promise((resolve, reject) => {
    db.get('SELECT id, username, password_hash as passwordHash FROM users WHERE username = ?', [ username ], (err, row) => {
      if (err) reject(err);
      else if (!row) resolve(null);
      else resolve(row as User);
    });
  });
}