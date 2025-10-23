import express from "express";
import { check_and_consume_quota, get_quota } from "./db/redis/methods.js";
import { validateQuotaRequest } from "./middlewares/validateRequest.js";
import bodyParser from "body-parser";

const app = express();
const PORT = process.env.APPLICATION_PORT;

app.use(bodyParser.json());

app.post("/check", validateQuotaRequest, async (req, res) => {
  //check and consume quota
  const user = req.body.user;
  const resource = req.body.resource;

  const result = await check_and_consume_quota(user, resource);
  const status = result.allowed ? 200 : 429;
  res.status(status).json(result);
});

app.get("/quota", validateQuotaRequest, async (req, res) => {
  // Returns current usage, remaining quota, reset time.
  const user = req.body.user;
  const resource = req.body.resource;

  const result = await get_quota(user, resource);
  res.status(200).json(result);
});

app.get("/config", (req, res) => {
  // admin: set limits (authenticated)
});

app.get("/metrics", (req, res) => {});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
