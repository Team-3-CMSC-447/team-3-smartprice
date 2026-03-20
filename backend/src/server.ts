/* Main server file for the backend. Sets up the Express server, configures middleware,
 and defines routes. By defult its assume that the port is 4000*/
import express from 'express';
import session from 'express-session';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import authRouter from './routes/auth';
import googleAuthRouter from './oauth/googleAuth';

const app = express();

app.use(express.json());

app.use(
  session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: false,
    // TODO: configure store e.g. connect-sqlite3
  })
);

app.use('/api/auth', authRouter);
app.use('/api/auth', googleAuthRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});