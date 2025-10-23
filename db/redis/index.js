import { createClient } from "redis";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Load environment variables
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../../.env") });

const client = createClient({
  username: process.env.REDIS_USER,
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    connectTimeout: 5000,
    reconnectStrategy: (retries) => {
      if (retries > 10) return new Error("Redis reconnect attempts exhausted");
      return Math.min(retries * 100, 2000);
    },
  },
});

client.on("error", (err) => console.log("Redis Client Error", err));

await client.connect();

if (!client.isOpen) {
  await client.connect();
}

export default client;
