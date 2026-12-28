import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("Redis url is missing in ENV");
}

export const redis = createClient({
  url: redisUrl,
});

redis.on("error", (error) => {
  console.error("Redis Client Error:", error);
});

export async function connectRedis() {
  if (!redis.isOpen) {
    await redis.connect();
  }
  console.log("Redis connected successfully");
}
