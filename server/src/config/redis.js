import Redis from "ioredis";

let redisClient = null;

export function connectRedis(url) {
  if (!url) {
    console.log("Redis URL not configured. Continuing without Redis.");
    return null;
  }

  try {
    redisClient = new Redis(url, {
      maxRetriesPerRequest: 2
    });
    redisClient.on("connect", () => console.log("Redis connected"));
    redisClient.on("error", (err) => console.log("Redis error:", err.message));
    return redisClient;
  } catch (err) {
    console.log("Redis initialization failed:", err.message);
    return null;
  }
}

export function getRedis() {
  return redisClient;
}

