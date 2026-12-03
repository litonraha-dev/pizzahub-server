import "dotenv/config";
import cors from "cors";
import express from "express";
import { MongoClient } from "mongodb";

const app = express();
const port = process.env.PORT ?? 5000;
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";
const mongo = process.env.MONGODB_URI
  ? new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 })
  : null;

app.use(cors({ origin: clientOrigin, credentials: true }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/ready", async (_req, res) => {
  if (!mongo) {
    return res.status(503).json({ status: "unavailable" });
  }

  try {
    await mongo.db().command({ ping: 1 });
    return res.json({ status: "ready" });
  } catch {
    return res.status(503).json({ status: "unavailable" });
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(port, () => {
  console.log(`PizzaHub API listening on port ${port}`);
});
