/* Respond to customer action. Customer authentication routes. Customers can register, login, and logout. Registration creates a new user in the database. 
Login checks the username and password against the database and, if successful, stores the user information in the session. 
Logout will destroy the session. The session is used to keep the user logged in across requests. When a user logs in, their 
information is stored in the session, and when they log out, the session is destroyed.*/

import { Router } from 'express';
import { Database } from 'sqlite3';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { createUser, findByUsername, User } from '../dao/users';

const router = Router();
let db: Database;

async function initDb() {
  if (!db) {
    const sqlite = sqlite3.verbose();
    db = await open({
      filename: './data/sessionauth.db',
      driver: sqlite.Database,
    }) as unknown as Database;
    await db.run(
      'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT)'
    );
  }
  return db;
}

router.post('/register', async (req, res) => {
  try {
    const { username, passwordHash } = req.body;
    const database = await initDb();
    const id = await createUser(database, { username, passwordHash });
    res.json({ id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, passwordHash } = req.body;
    const database = await initDb();
    const user = await findByUsername(database, username);
    if (user && user.passwordHash === passwordHash) {
      // store user in session
      req.session.user = { id: user.id, username: user.username };
      res.json({ success: true });
    } else {
      res.status(401).json({ success: false });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

export default router;