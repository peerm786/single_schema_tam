import Redis from "ioredis";

let redis: Redis | null = null;

export const connectToRedis = async () => {
    const host = process.env.REDIS_HOST || '127.0.0.1';
    const port = parseInt(process.env.REDIS_PORT || '6379');

    if (!redis) {
        redis = new Redis({
            host: host,
            port: port,
        }).on('error', (err) => {
            console.log('Redis Client Error', err);
            throw err;
        });
    }
};

export const getRedis = (): Redis => {
    if (!redis) throw new Error("Redis not initialized. Call connectToRedis() first.");
    return redis;
};