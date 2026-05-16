import { createClient } from 'redis';

let redisClient;
let redisReady = false;

export async function connectCache() {
  if (!process.env.REDIS_URL) return;

  redisClient = createClient({
    url: process.env.REDIS_URL,
    socket: {
      reconnectStrategy: false,
      connectTimeout: 1000,
    },
  });
  redisClient.on('error', (error) => {
    redisReady = false;
    console.warn('Redis cache unavailable:', error.message);
  });

  try {
    await redisClient.connect();
    redisReady = true;
  } catch (error) {
    redisReady = false;
    console.warn('Redis cache unavailable:', error.message);
  }
}

export async function getCachedJson(key) {
  if (!redisReady) return null;
  const value = await redisClient.get(key);
  return value ? JSON.parse(value) : null;
}

export async function setCachedJson(key, value, ttlSeconds = 60) {
  if (!redisReady) return;
  await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
}

export async function disconnectCache() {
  if (redisClient?.isOpen) {
    await redisClient.quit();
  }
}
