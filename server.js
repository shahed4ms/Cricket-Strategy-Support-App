import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import { OAuth2Client } from 'google-auth-library';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import crypto from 'crypto';

const app = express();
const port = 3001;

const CLIENT_ID = "704322719555-958aa5sa3m5005k9uv7u2g92vhn4vv4q.apps.googleusercontent.com";
const client = new OAuth2Client(CLIENT_ID);

app.use(cors());
app.use(express.json());

// Simple JSON DB Implementation
const dbPath = path.resolve('db.json');
async function readDb() {
  if (!existsSync(dbPath)) {
    return { users: [], history: [] };
  }
  const data = await fs.readFile(dbPath, 'utf-8');
  return JSON.parse(data);
}

async function writeDb(data) {
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
}

app.post('/api/verify', async (req, res) => {
  const { token, access_token } = req.body;

  if (!token && !access_token) {
    return res.status(400).json({ success: false, error: "Token is required" });
  }

  try {
    let payload;
    if (access_token) {
      const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${access_token}`);
      payload = await response.json();
      if (payload.error) {
        throw new Error(payload.error_description || "Invalid access token");
      }
      console.log("Verified User Payload (access_token):", payload);
    } else {
      const ticket = await client.verifyIdToken({
          idToken: token,
          audience: CLIENT_ID,
      });

      payload = ticket.getPayload();
      console.log("Verified User Payload:", payload);
    }

    // Save or update user in DB
    const db = await readDb();
    let user = db.users.find(u => u.email === payload.email);
    
    if (!user) {
      // Create new user
      user = {
        id: crypto.randomUUID(),
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        avatar_url: payload.picture,
        created_at: new Date().toISOString()
      };
      db.users.push(user);
      await writeDb(db);
    } else {
      // Update existing user info
      user.name = payload.name || user.name;
      user.avatar_url = payload.picture || user.avatar_url;
      await writeDb(db);
    }

    res.json({ success: true, user: user });
  } catch (error) {
    console.error("Error verifying token:", error);
    res.status(401).json({ success: false, error: "Invalid or expired token" });
  }
});

// Save recommendation history
app.post('/api/history', async (req, res) => {
  const { userId, type, inputData, recommendationResult } = req.body;
  if (!userId || !type || !inputData || !recommendationResult) {
    return res.status(400).json({ success: false, error: "Missing required fields" });
  }

  try {
    const db = await readDb();
    const newEntry = {
      id: crypto.randomUUID(),
      userId,
      type,
      inputData,
      recommendationResult,
      created_at: new Date().toISOString()
    };
    db.history.push(newEntry);
    await writeDb(db);
    res.json({ success: true, entry: newEntry });
  } catch (error) {
    console.error("Error saving history:", error);
    res.status(500).json({ success: false, error: "Failed to save history" });
  }
});

// Get user recommendation history
app.get('/api/history/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const db = await readDb();
    const userHistory = db.history.filter(h => h.userId === userId);
    // Sort by newest first
    userHistory.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json({ success: true, history: userHistory });
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ success: false, error: "Failed to fetch history" });
  }
});

// Delete history entry
app.delete('/api/history/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await readDb();
    db.history = db.history.filter(h => h.id !== id);
    await writeDb(db);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting history:", error);
    res.status(500).json({ success: false, error: "Failed to delete history" });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
