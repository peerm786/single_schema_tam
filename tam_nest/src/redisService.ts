import { Injectable } from '@nestjs/common';
import { connectToRedis, getRedis } from 'configs/redis.config';
const Redis = require('ioredis');
import 'dotenv/config';




let redis: any;

connectToRedis().then(() => {
  redis = getRedis();
  console.log('Redis initialized');
}).catch((error) => {
  console.error('Error connecting to Redis:', error);
});

@Injectable()
export class RedisService {

  async getJsonData(key: string, collectionName?: string): Promise<any> {
    try {
      if (!redis) throw new Error('Redis not initialized');

      const parts = key.split(":");
      const requiredMarkers = ["CK", "FNGK", "FNK", "CATK", "AFGK", "AFK", "AFVK"];

      for (const marker of requiredMarkers) {
        const idx = parts.indexOf(marker);
        if (idx === -1 || !parts[idx + 1] || parts[idx + 1] === "undefined" || parts.length <= 14) {
          throw new Error(`Invalid Redis key: missing or invalid marker "${marker}"`);
        }
      }

      const redisResult = await redis.call('JSON.GET', key);

      if (!redisResult) return null;

      return redisResult;

    } catch (error) {
      throw error;
    }
  }
   async exist(key:string,collectionName: string) {
    try {
      // Check CACHE_MANAGER first
      // let cachedResult = await this.cacheManager.get<string>(key);
      // if (cachedResult) {
      //   return 1;
      // }
      return await redis.call('EXISTS', key);       
     
    } catch (error) {
      throw error;
    }
  }

   async getKeys(key: string , collectionName?: string, isKeySuffix = false) {
    try {
      let redisKey
    
        if(key.endsWith(':'))
          redisKey = isKeySuffix ? '*:'+ key : key + '*';
        else
          redisKey = isKeySuffix ? '*:'+ key : key + ':*';

        const parts = key.split(":").map(p => p.trim());
        const KeyrequiredMarkers = ["CK", "FNGK", "FNK", "CATK", "AFGK", "AFK", "AFVK"];
        KeyrequiredMarkers.forEach(marker => {
          const idx = parts.indexOf(marker);
          if (parts[idx + 1] === "undefined" || parts[idx + 1] === '') {
            throw new Error(`Invalid Redis key`);
          }
        });

        // Use CACHE_MANAGER to get cached keys list
        // const cacheKey = `keys:${redisKey}`;
        // let cachedKeys = await this.cacheManager.get<string>(cacheKey);
        // if (cachedKeys) {
        //   return JSON.parse(cachedKeys);
        // }

        return await redis.keys(redisKey);    
     
    } catch (error) {
      throw error;
    }
  }
  async select(db: number) {
    return redis.select(db);
  }

  async scan(cursor: string, ...args: any[]) {
    return redis.scan(cursor, ...args);
  }

  async ttl(key: string) {
    return redis.ttl(key);
  }

  async type(key: string) {
    return redis.type(key);
  }

  async call(command: string, ...args: any[]) {
    return redis.call(command, ...args);
  }

  async get(key: string) {
    return redis.get(key);
  }

  async set(key: string, value: any) {
    return redis.set(key, value);
  }

  async del(key: string) {
    return redis.del(key);
  }

 

  async hgetall(key: string) {
    return redis.hgetall(key);
  }

  async lrange(key: string, start: number, stop: number) {
    return redis.lrange(key, start, stop);
  }

  async rpush(key: string, ...values: any[]) {
    return redis.rpush(key, ...values);
  }

  async smembers(key: string) {
    return redis.smembers(key);
  }

  async sadd(key: string, ...members: any[]) {
    return redis.sadd(key, ...members);
  }

  async zrange(key: string, start: number, stop: number, ...args: any[]) {
    return redis.zrange(key, start, stop, ...args);
  }

  async zadd(key: string, ...args: any[]) {
    return redis.zadd(key, ...args);
  }

  async dump(key: string) {
    return redis.dump(key);
  }

  async restore(key: string, ttl: number, value: Buffer, ...args: any[]) {
    return redis.restore(key, ttl, value, ...args);
  }

  async pexpire(key: string, ms: number) {
    return redis.pexpire(key, ms);
  }

  async exists(key: string) {
    return redis.exists(key);
  }

  async ping() {
    return redis.ping();
  }
  
}