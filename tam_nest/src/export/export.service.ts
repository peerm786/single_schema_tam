import { Inject, Injectable, Logger } from '@nestjs/common';
import { RedisService } from 'src/redisService';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as https from 'https';
import * as pg from 'pg'

import axios, { AxiosInstance } from 'axios';
import { MongoClient, Db, GridFSBucket, ObjectId } from 'mongodb';
import FormData from 'form-data';
import { Readable } from 'stream';
// import { CommonService } from 'src/common.Service';
import { connectToRedis } from 'src/logsDetails/mongoClient';
import { JwtService } from '@nestjs/jwt';
import { CustomException } from 'src/customException';
// import { exportdata, ImportClientOptions } from 'src/dto';
// import { EnvData } from 'src/envData/envData.service';
import Redis from "ioredis";
import { decrypt, encrypt } from 'src/utility/encryptDPD';
import * as nodemailer from 'nodemailer';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
// Vault configuration from environment


@Injectable()
export class ExportClientservice {
  private readonly logger = new Logger(ExportClientservice.name);
  private readonly vaultClient: AxiosInstance;
  private readonly encryptedBackupDir: string;
  private VAULT_URL
  private VAULT_TOKEN
  private VAULT_KEY
  private VAULT_CONTEXT
  private transporter
  constructor(@Inject(RedisService)
  private readonly redisService: RedisService,
  private readonly jwtService: JwtService,
  private readonly tenantPrismaService: TenantPrismaService,
  private readonly tenantContextService: TenantContextService,
    // private readonly CommonService: CommonService,
    // private readonly jwtService: JwtService, private readonly envData:EnvData,
  ) {

    const httpsAgent = new https.Agent({
      rejectUnauthorized: false,
      keepAlive: true,
      timeout: 60000,
    });
    //let vaultConfig = this.envData.getVaultConfig()
    this.VAULT_URL = process.env.VAULT_URL;
    this.VAULT_TOKEN = process.env.VAULT_TOKEN;
    this.VAULT_KEY = process.env.VAULT_KEY;
    this.VAULT_CONTEXT = process.env.VAULT_CONTEXT || 'redis-backup-context';

    this.vaultClient = axios.create({
      baseURL: this.VAULT_URL,//VAULT_URL,
      httpsAgent,
      timeout: 60000,
      headers: {
        'X-Vault-Token': this.VAULT_TOKEN,//VAULT_TOKEN,
        'Content-Type': 'application/json',
      },
    });

    this.encryptedBackupDir = path.join(process.cwd(), 'encrypted-backups');    
  }

   getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  /**
   * Encrypt data using Vault Transit secrets engine
   */
  private async encryptWithVaultTransit(plaintext: string): Promise<string> {
    if (!this.VAULT_URL || !this.VAULT_TOKEN || !this.VAULT_KEY) {
      throw new Error('VAULT_URL, VAULT_TOKEN, and VAULT_KEY must be configured');
    }

    const context = Buffer.from(this.VAULT_CONTEXT).toString('base64');
    const base64Plaintext = Buffer.from(plaintext, 'utf-8').toString('base64');

    this.logger.log(`Encrypting data with Vault Transit using key: ${this.VAULT_KEY}`);

    try {
      const response = await this.vaultClient.post(`/v1/transit/encrypt/${this.VAULT_KEY}`, {
        plaintext: base64Plaintext,
        context: context,
      });

      const ciphertext = response.data?.data?.ciphertext;
      if (!ciphertext) {
        throw new Error('No ciphertext returned from Vault');
      }

      this.logger.log('Data encrypted successfully with Vault Transit');
      return ciphertext;
    } catch (error: any) {
      const errorMessage = error.response?.data?.errors?.join(', ') || error.message;
      this.logger.error(`Vault Transit encrypt error: ${errorMessage}`);
      throw new Error(`Failed to encrypt with Vault Transit: ${errorMessage}`);
    }
  }

  /**
   * Decrypt data using Vault Transit secrets engine
   */
  private async decryptWithVaultTransit(ciphertext: string, encryptionConfig?: any): Promise<string> {

    const context = Buffer.from(this.VAULT_CONTEXT).toString('base64');

    this.logger.log(`Decrypting data with Vault Transit using key: ${encryptionConfig.key}`);

    try {



      const response = await this.vaultClient.post(
        `${encryptionConfig.url}/v1/transit/decrypt/${encryptionConfig.key}`,
        {
          ciphertext: ciphertext,
          context: context,
        },
        {
          headers: {
            'X-Vault-Token': encryptionConfig.token,
            'Content-Type': 'application/json',
          },
        },
      )

      const base64Plaintext = response.data?.data?.plaintext;
      if (!base64Plaintext) {
        throw new Error('No plaintext returned from Vault');
      }

      const plainText = Buffer.from(base64Plaintext, 'base64').toString('utf-8');

      this.logger.log('Data decrypted successfully with Vault Transit');
      return plainText;
    } catch (error: any) {

      const errorMessage = error.response?.data?.errors?.join(', ') || error.message;
      this.logger.error(`Vault Transit decrypt error: ${errorMessage}`);
      throw new Error(`Failed to decrypt with Vault Transit: ${errorMessage}`);
    }
  }

  /**
   * Read backup from local file
   */


  /**
   * Extract CK, FNGK, FNK, CATK, and AFGK values from a Redis key string
   * Key format: CK:value:FNGK:value:FNK:value:CATK:value:AFGK:value:AFK:value:AFVK:value:...
   */
  private extractKeySegments(key: string): { CK?: string; FNGK?: string; FNK?: string; CATK?: string; AFGK?: string } {
    const parts = key.split(':');
    const result: { CK?: string; FNGK?: string; FNK?: string; CATK?: string; AFGK?: string } = {};

    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === 'CK' && i + 1 < parts.length) {
        result.CK = parts[i + 1];
      } else if (parts[i] === 'FNGK' && i + 1 < parts.length) {
        result.FNGK = parts[i + 1];
      } else if (parts[i] === 'FNK' && i + 1 < parts.length) {
        result.FNK = parts[i + 1];
      } else if (parts[i] === 'CATK' && i + 1 < parts.length) {
        result.CATK = parts[i + 1];
      } else if (parts[i] === 'AFGK' && i + 1 < parts.length) {
        result.AFGK = parts[i + 1];
      }
    }

    return result;
  }

  /**
   * Extract all key segments including AFK and AFVK from a Redis key string
   */
  private extractAllKeySegments(key: string): { CK?: string; FNGK?: string; FNK?: string; CATK?: string; AFGK?: string; AFK?: string; AFVK?: string } {
    const parts = key.split(':');
    const result: { CK?: string; FNGK?: string; FNK?: string; CATK?: string; AFGK?: string; AFK?: string; AFVK?: string } = {};

    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === 'CK' && i + 1 < parts.length) {
        result.CK = parts[i + 1];
      } else if (parts[i] === 'FNGK' && i + 1 < parts.length) {
        result.FNGK = parts[i + 1];
      } else if (parts[i] === 'FNK' && i + 1 < parts.length) {
        result.FNK = parts[i + 1];
      } else if (parts[i] === 'CATK' && i + 1 < parts.length) {
        result.CATK = parts[i + 1];
      } else if (parts[i] === 'AFGK' && i + 1 < parts.length) {
        result.AFGK = parts[i + 1];
      } else if (parts[i] === 'AFK' && i + 1 < parts.length) {
        result.AFK = parts[i + 1];
      } else if (parts[i] === 'AFVK' && i + 1 < parts.length) {
        result.AFVK = parts[i + 1];
      }
    }

    return result;
  }

  /**
   * Check if a key matches the FNK filter
   * Returns true if FNK is "*" (wildcard) or if the key's FNK matches the filter
   */
  private keyMatchesFNKFilter(key: string, fnkFilter: string): boolean {
    if (fnkFilter === '*') {
      return true;
    }

    const segments = this.extractKeySegments(key);
    return segments.FNK === fnkFilter;
  }

  /**
   * Replace CK, CATK, and AFGK segments in a Redis key string
   * Key format: CK:value:FNGK:value:FNK:value:CATK:value:AFGK:value:AFK:value:AFVK:value:...
   */


  /**
   * Build key pattern for matching/replacement
   * Pattern: CK:value:FNGK:value:FNK:value:CATK:value:AFGK:value
   */


  /**
   * Recursively replace the OLD key pattern with NEW key pattern in data
   * Only replaces exact pattern matches
   */
  private replacePatternInData(
    data: any,
    oldPattern: string,
    newPattern: string
  ): any {
    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data === 'string') {
      // Check if string contains the old pattern
      if (oldPattern && newPattern && oldPattern !== newPattern && data.includes(oldPattern)) {
        return data.split(oldPattern).join(newPattern);
      }
      return data;
    }

    if (Array.isArray(data)) {
      return data.map(item => this.replacePatternInData(item, oldPattern, newPattern));
    }

    if (typeof data === 'object') {
      const result: Record<string, any> = {};
      for (const [key, value] of Object.entries(data)) {
        // Replace pattern in object keys too
        let newKey = key;
        if (oldPattern && newPattern && oldPattern !== newPattern && key.includes(oldPattern)) {
          newKey = key.split(oldPattern).join(newPattern);
        }
        result[newKey] = this.replacePatternInData(value, oldPattern, newPattern);
      }
      return result;
    }

    // For numbers, booleans, etc., return as-is
    return data;
  }

  /**
   * Recursively replace ALL occurrences of CK, CATK, AFGK values in data
   * Used when FNK = "*" (wildcard) - replaces everywhere
   */
  private replaceAllValuesInData(
    data: any,
    replacements: { oldValue: string; newValue: string }[]
  ): any {
    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data === 'string') {
      let result = data;
      for (const { oldValue, newValue } of replacements) {
        if (oldValue && oldValue !== newValue) {
          // Replace CK:oldValue, CATK:oldValue, AFGK:oldValue patterns
          result = result.split(`CK:${oldValue}`).join(`CK:${newValue}`);
          // result = result.split(`CATK:${oldValue}`).join(`CATK:${newValue}`);
          // result = result.split(`AFGK:${oldValue}`).join(`AFGK:${newValue}`);
        }
      }
      return result;
    }

    if (Array.isArray(data)) {
      return data.map(item => this.replaceAllValuesInData(item, replacements));
    }

    if (typeof data === 'object') {
      const result: Record<string, any> = {};
      for (const [key, value] of Object.entries(data)) {
        // Replace in object keys too
        let newKey = key;
        for (const { oldValue, newValue } of replacements) {
          if (oldValue && oldValue !== newValue) {
            newKey = newKey.split(`CK:${oldValue}`).join(`CK:${newValue}`);
            // newKey = newKey.split(`CATK:${oldValue}`).join(`CATK:${newValue}`);
            // newKey = newKey.split(`AFGK:${oldValue}`).join(`AFGK:${newValue}`);
          }
        }
        result[newKey] = this.replaceAllValuesInData(value, replacements);
      }
      return result;
    }

    // For numbers, booleans, etc., return as-is
    return data;
  }

  /**
   * Helper method to import decoded value to Redis based on type
   */
  private async importDecodedValue(redis: any, key: string, decoded: any, ttl: number): Promise<void> {
    if (decoded.type === 'json') {
      const jsonData = typeof decoded.data === 'string' ? decoded.data : JSON.stringify(decoded.data);
      await redis.call('JSON.SET', key, '$', jsonData);
    } else if (decoded.type === 'string') {
      await redis.set(key, decoded.data);
    } else if (decoded.type === 'hash') {
      await redis.hset(key, decoded.data);
    } else if (decoded.type === 'list') {
      if (decoded.data.length > 0) {
        await redis.rpush(key, ...decoded.data);
      }
    } else if (decoded.type === 'set') {
      if (decoded.data.length > 0) {
        await redis.sadd(key, ...decoded.data);
      }
    } else if (decoded.type === 'zset') {
      const args: (string | number)[] = [];
      for (let i = 0; i < decoded.data.length; i += 2) {
        args.push(decoded.data[i + 1], decoded.data[i]);
      }
      if (args.length > 0) {
        await redis.zadd(key, ...args);
      }
    } else if (decoded.type === 'dump') {
      const dumpBuffer = Buffer.from(decoded.data, 'base64');
      await redis.restore(key, ttl, dumpBuffer, 'REPLACE');
    }

    // Set TTL if applicable
    if (ttl > 0) {
      await redis.pexpire(key, ttl);
    }
  }



  private async getKeysToExport(options: any, redis: any): Promise<string[]> {
    const pattern = `CK:${options.CK}:*`;

    this.logger.log(`Built pattern: ${pattern}`);

    let keys: string[] = [];
    let cursor = '0';
    do {
      const [nextCursor, batch] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      keys.push(...batch);
    } while (cursor !== '0');

    const beforeCount = keys.length;
    keys = keys.filter(key => !key.includes('AFP'));
    this.logger.log(`Excluded AFP keys: ${beforeCount - keys.length} removed, ${keys.length} remaining`);

    return keys;
  }
  private async exportKeyBatch(
    keys: string[],

  ): Promise<any['keys']> {
    const result: any['keys'] = [];

    for (const key of keys) {
      try {
        const [ttl, type] = await Promise.all([
          this.redisService.ttl(key),
          this.redisService.type(key),
        ]);

        let value

        if (type === 'ReJSON-RL' || type === 'json') {
          const jsonValue = await this.redisService.call('JSON.GET', key);
          if (jsonValue) {
            value = { type: 'json', data: JSON.parse(jsonValue) };
          }
        } else if (type === 'string') {
          const strValue = await this.redisService.get(key);
          if (strValue) {
            value = { type: 'string', data: strValue };
          }
        } else if (type === 'hash') {
          const hashValue = await this.redisService.hgetall(key);
          if (hashValue) {
            value = { type: 'hash', data: hashValue };
          }
        } else if (type === 'list') {
          const listValue = await this.redisService.lrange(key, 0, -1);
          if (listValue) {
            const payload = JSON.stringify({ type: 'list', data: listValue });
            value = JSON.parse(payload);
          }
        } else if (type === 'set') {
          const setValue = await this.redisService.smembers(key);
          if (setValue) {
            const payload = JSON.stringify({ type: 'set', data: setValue });
            value = JSON.parse(payload);
          }
        } else if (type === 'zset') {
          const zsetValue = await this.redisService.zrange(key, 0, -1, 'WITHSCORES');
          if (zsetValue) {
            const payload = JSON.stringify({ type: 'zset', data: zsetValue });
            value = JSON.parse(payload);
          }
        } else {
          const dump = await this.redisService.dump(key);
          if (dump && Buffer.isBuffer(dump)) {
            const payload = JSON.stringify({ type: 'dump', data: dump.toString('base64') });
            value = JSON.parse(payload);
          }
        }

        if (value) {
          result.push({
            key,
            value,
            ttl: ttl > 0 ? ttl * 1000 : 0,
            type,
          });
        }
      } catch (error) {
        // this.logger.error(`Failed to export key ${key}: ${error.message}`);
      }
    }

    return result;
  }


  async getFile(id: string, context: string) {
    const client = new MongoClient(context);
    let decrypted: Buffer
    const chunks: Buffer[] = [];
    const db = client.db();
    const bucket = new GridFSBucket(db)
    const downloadStream = bucket.openDownloadStream(new ObjectId(id));
    return new Promise<Buffer>((resolve, reject) => {
      downloadStream.on('data', (chunk) => chunks.push(chunk));
      downloadStream.on('end', async () => {
        const ciphertext = Buffer.concat(chunks)
        try {
          // const decrypted = await this.decryptFile(ciphertext,context);
          // if(enableEncryption){
          //  decrypted = await this.aes256ctrDecrypt(ciphertext);
          // }else{
          decrypted = ciphertext;
          // }
          resolve(decrypted);
        } catch (err) {
          reject(err);
        }
      });
      downloadStream.on('error', reject);
    });
  }

  async uploadFile(file: { buffer: Buffer; filename: string; mimetype: string; size: number }, context: string): Promise<any> {

    const client = new MongoClient(context);
    try {
      await client.connect();
      console.log('MongoDB connected successfully');
      const db = client.db();
      const bucket = new GridFSBucket(db);
      const uploadStream = bucket.openUploadStream(file.filename, {
        metadata: { contentType: file.mimetype },
      });
      const fileId = uploadStream.id.toString();

      await new Promise<void>((resolve, reject) => {
        const readableStream = Readable.from(file.buffer);
        readableStream.pipe(uploadStream)
          .on('finish', () => {
            console.log('GridFS upload complete, fileId:', fileId);
            resolve();
          })
          .on('error', (err) => {
            console.error('GridFS upload error:', err);
            reject(err);
          });
      });

      return { message: 'File uploaded successfully', fileId };
    } finally {
      await client.close();
    }
  }

  private async uploadToSeaweed(fileName: string, content: string, dfsConfig): Promise<string> {
    if (!dfsConfig.HOST) {
      throw new Error('SEAWEED_OUTPUT_HOST must be configured in environment');
    }

    const fileUrl = `${dfsConfig.HOST}/${fileName}-AMDKeys`;
    const buffer = Buffer.from(content, 'utf-8');
    const form = new FormData();
    form.append('file', Readable.from(buffer), {
      filename: fileName,
      contentType: 'application/json',
    });

    const authConfig: any = {};
    if (dfsConfig?.USERNAME && dfsConfig?.PASSWORD) {
      authConfig.auth = {
        username: dfsConfig.USERNAME,
        password: dfsConfig.PASSWORD,
      };
    }

    const response = await axios.post(fileUrl, form, {
      headers: { ...form.getHeaders() },
      ...authConfig,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    this.logger.log(`Uploaded to SeaweedFS: ${fileUrl} (status: ${response.status})`);
    return `${fileName}`;
  }

  async splitcommonkey(key, spliter) {
    const parts = key.split(':');
    const index = parts.findIndex((part) => part === spliter);

    if (index !== -1) {
      return parts[index + 1];
    }
  }


  async exportWithReplacement(info: any, token): Promise<{
    // imported: number;
    // failed: number;
    // totalKeys: number;

  }> {
    let mongoClient: MongoClient | null = null;

    try {
      let imported = 0;
      let failed = 0;
      let FilePath
      // Connect to Redis using HOST and PORT from environment variables
      await connectToRedis();
      // const redis = getRedis();

      this.logger.log('Connected to Redis');
      let decodetoken = await this.jwtService.decode(token)
      let clientCode = decodetoken?.client  //process.env.CLIENTCODE
      const bldc = info.bldcKey;

      const tenantcode = process.env.TENANT_CODE

      const bldcjson = JSON.parse(await this.redisService.getJsonData(bldc, tenantcode));

      let findAllKeys: string[] = []
      await this.bldcFormatJson(bldcjson, findAllKeys, clientCode)
      findAllKeys = findAllKeys.filter((item, index) => findAllKeys.indexOf(item) === index);
      let keysToExport: any[] = []
      //  console.log('allKeysLen',findAllKeys.length);

      for (let i = 0; i < findAllKeys.length; i++) {
        keysToExport.push(...await this.redisService.getKeys(findAllKeys[i], clientCode))
      }
      const setkey = info.setUpKeyInfo.tenantprefix;
      const appkey = info.setUpKeyInfo.appprefix;

      const setkeyResults = await this.redisService.getKeys(setkey, clientCode);
      const appkeyResults = await this.redisService.getKeys(appkey, clientCode);

      keysToExport.push(...setkeyResults);
      keysToExport.push(...appkeyResults);



      const pgScript = await this.generateOrgDataScript(token);

      // if (pgKeysFromExport.length > 0) {
      //   await this.insertOrgDataToPG(pgKeysFromExport, token);
      // }

      if (keysToExport.length === 0) {
        throw new Error('No keys found to export');
      }
      // return keysToExport
      const backupData: any = {
        timestamp: new Date().toISOString(),
        totalKeys: keysToExport.length,
        keys: [],
      };
      const batchSize = 100;
      for (let i = 0; i < keysToExport.length; i += batchSize) {
        const batch = keysToExport.slice(i, i + batchSize);
        const batchData = await this.exportKeyBatch(batch);
        backupData.keys.push(...batchData);
        // this.logger.log(`Processed ${Math.min(i + batchSize, backupData.length)}/${backupData.length} keys`);
      }

      this.logger.log(`Found ${backupData.keys.length} keys to export`);

      return {
        fileName: `export_${tenantcode}-AMDKeys.json`,
        buffer: Buffer.from(JSON.stringify(backupData), 'utf-8').toJSON(),
        imported: backupData.keys.length,
        failed,
        totalKeys: backupData.keys.length,
        pgScriptFileName: `export_${tenantcode}-pg.sql`,
        pgScript: pgScript.toJSON(),
      };
    } catch (error: any) {
      this.logger.error(`Export failed: ${error.message}`);
      throw error;
    } finally {
      if (mongoClient) {
        await (mongoClient as MongoClient).close();
      }
    }
  }

  async exportWithallReplacement(info: any, token): Promise<any> {
    const { Client } = pg;
    const pgClient = new Client({ connectionString: process.env.DATABASE_URL });

    try {
      await pgClient.connect();

      this.logger.log('[exportWithallReplacement] Connected to PostgreSQL');

      const dbUrl = new URL(process.env.DATABASE_URL!);
      // const dbSchema = dbUrl.searchParams.get('schema');
      const dbSchema = this.tenantContextService.getSchema();

      const deployIds: string[] = Array.isArray(info.bldc) ? info.bldc : [info.bldc];

      const finalResponse: any[] = [];

      for (const deployId of deployIds) {

        // Fetch deploy record from PostgreSQL
        const result = await pgClient.query(
          `SELECT tenant_code, ag_code, app_code, build_key, setupkeyprefix FROM ${dbSchema}.tam_app_deploy_dtl WHERE deploy_id = $1`,
          [deployId]
        );

        if (result.rows.length === 0) {
          this.logger.warn(`[exportWithallReplacement] No record found for deploy_id: ${deployId}`);
          finalResponse.push({ deployId, status: 'skipped', reason: `No record found for deploy_id: ${deployId}` });
          continue;
        }

        const { tenant_code, ag_code, app_code, build_key, setupkeyprefix } = result.rows[0];

        if (!build_key) {
          this.logger.warn(`[exportWithallReplacement] build_key is null for deploy_id: ${deployId}`);
          finalResponse.push({ deployId, tenant_code, ag_code, app_code, status: 'skipped', reason: 'build_key is null' });
          continue;
        }


        // Check whether build_key exists in tam_amd_registry
        const buildKeyCheck = await pgClient.query(
          `SELECT full_key FROM ${dbSchema}.tam_amd_registry WHERE full_key = $1`,
          [build_key]
        );
        const buildKeyExists = buildKeyCheck.rows.length > 0;
        // Fetch BLDC JSON from tam_amd_registry
        const bldcRow = await pgClient.query(
          `SELECT data FROM ${dbSchema}.tam_amd_registry WHERE full_key = $1`,
          [build_key]
        );

        if (bldcRow.rows.length === 0 || !bldcRow.rows[0].data) {
          finalResponse.push({ deployId, tenant_code, ag_code, app_code, status: 'skipped', reason: 'BLDC data not found in tam_amd_registry' });
          continue;
        }

        const bldcjson = typeof bldcRow.rows[0].data === 'string'
          ? JSON.parse(bldcRow.rows[0].data)
          : bldcRow.rows[0].data;

        // Decode token to get clientCode (required by bldcFormatJson)
        const decodetoken = await this.jwtService.decode(token);
        const clientCode = decodetoken?.client;

        // Use bldcFormatJson to collect all keys from the BLDC structure
        let findAllKeys: string[] = [];
        await this.bldcFormatJson(bldcjson, findAllKeys, clientCode);
            console.log()
        // Add setupkeyprefix (appprefix + tenantprefix) to the key list
        if (setupkeyprefix) {
          const setupKeyJson = typeof setupkeyprefix === 'string' ? JSON.parse(setupkeyprefix) : setupkeyprefix;
          if (setupKeyJson?.appprefix) findAllKeys.push(setupKeyJson.appprefix);
          if (setupKeyJson?.tenantprefix) findAllKeys.push(setupKeyJson.tenantprefix);
        }

        findAllKeys = [...new Set(findAllKeys)];
        // For each key, fetch all matching rows from tam_amd_registry (replaces redisService.getKeys)
        const collectedRows: { full_key: string; data: any }[] = [];
        for (const key of findAllKeys) {
          const rows = await pgClient.query(
            `SELECT full_key, data FROM ${dbSchema}.tam_amd_registry WHERE full_key LIKE $1`,
            [`${key}%`]
          );
          collectedRows.push(...rows.rows);
        }

        // Generate PG SQL script — AMD keys included only when info.amkeys is passed
        // Duplicates are kept; ON CONFLICT (full_key) DO UPDATE handles them as updates
        const pgScriptBuffer = await this.generateOrgDataScript(
          token, tenant_code, app_code, ag_code, pgClient, dbSchema, collectedRows, deployId
        );

        // Generate per-table SQL sections.
        // All new-style tables link to the app via trs_app_code.
        // Older tables (tam_opr_org_master etc.) use plain app_code and are handled in generateOrgDataScript.
        const extraSections = await Promise.all([
          this.generateTableSection(pgClient, dbSchema, 'tam_rule_setup', 'rule_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_system_setup', 'ss_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_interface', 'i_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_handler', 'h_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_process', 'p_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_flow', 'f_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_step', 's_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_sch_job_template', 'schjt_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_sch_scheduled_job', 'schsj_id', app_code, 'trs_app_code'),
          this.generateTableSection(pgClient, dbSchema, 'tam_sch_job_thread_log', 'schjtl_id', app_code, 'trs_app_code'),
          this.generateTableSectionAll(pgClient, dbSchema, 'tam_message_schema', 'tamms_id'),
          this.generateTableSectionAll(pgClient, dbSchema, 'tam_msg_sch_field', 'tammsf_id'),
        ]);

        // Combine base postgres script with all extra table sections into one SQL file
        const combinedParts = [pgScriptBuffer.toString('utf-8'), ...extraSections].filter(s => s.trim().length > 0);
        const combinedScript = combinedParts.join('\n\n');

        const deployExport = {
          postgres: {
            fileName: `export_${tenant_code}-pg.sql`,
            pgScript: combinedScript,
          },
        };


        finalResponse.push(deployExport);
      }

      const response = {
        totalDeploysProcessed: finalResponse.length,
        data: finalResponse,
      };



      return response;

    } catch (error: any) {
      this.logger.error(`[exportWithallReplacement] Export failed: ${error.message}`);
      throw error;
    } finally {
      try { await pgClient.end(); } catch { }
    }
  }

  private async generateTableSection(
    pgClient: any,
    dbSchema: string,
    tableName: string,
    pkColumn: string,
    appCode: string,
    filterColumn: string = 'trs_app_code',
  ): Promise<string> {
    const esc = (v: any) => (v == null ? '' : String(v)).replace(/'/g, "''");

    const formatValue = (val: any, dataType: string): string => {
      if (val === null || val === undefined) {
        if (
          dataType === 'json' || dataType === 'jsonb' ||
          dataType === 'boolean' || dataType === 'date' ||
          dataType === 'integer' || dataType === 'bigint' ||
          dataType === 'smallint' || dataType === 'numeric' ||
          dataType === 'real' || dataType === 'double precision' ||
          dataType.includes('timestamp')
        ) return 'NULL';
        return `''`;
      }
      if (val instanceof Date) {
        return isNaN(val.getTime()) ? 'NULL' : `'${val.toISOString().slice(0, -1)}'`;
      }
      if (typeof val === 'object') {
        try { return `'${JSON.stringify(val).replace(/'/g, "''")}'`; }
        catch { return 'NULL'; }
      }
      if (dataType.includes('timestamp') || dataType === 'date') {
        try {
          const d = new Date(String(val));
          return isNaN(d.getTime()) ? 'NULL' : `'${d.toISOString().slice(0, -1)}'`;
        } catch { return 'NULL'; }
      }
      if (dataType === 'json' || dataType === 'jsonb') {
        const str = String(val).trim();
        return str ? `'${str.replace(/'/g, "''")}'` : 'NULL';
      }
      if (dataType === 'boolean') {
        if (val === true || val === 'true' || val === 't' || val === '1' || val === 1) return 'TRUE';
        if (val === false || val === 'false' || val === 'f' || val === '0' || val === 0) return 'FALSE';
        return 'NULL';
      }
      if (
        dataType === 'integer' || dataType === 'bigint' ||
        dataType === 'smallint' || dataType === 'numeric' ||
        dataType === 'real' || dataType === 'double precision'
      ) {
        const n = Number(val);
        return isNaN(n) ? 'NULL' : String(val);
      }
      return `'${esc(val)}'`;
    };

    const colsResult = await pgClient.query(
      `SELECT column_name, data_type
     FROM information_schema.columns
     WHERE table_schema = $1 AND table_name = $2
     ORDER BY ordinal_position`,
      [dbSchema, tableName]
    );
    const columns: Array<{ column_name: string; data_type: string }> = colsResult.rows;

    const rowsResult = await pgClient.query(
      `SELECT * FROM ${dbSchema}.${tableName} WHERE ${filterColumn} = $1`,
      [appCode]
    );

    if (rowsResult.rows.length === 0) {
      this.logger.log(`[generateTableSection] No ${tableName} records found for app_code: ${appCode}`);
      return '';
    }

    const nonPkCols = columns.filter(c => c.column_name !== pkColumn);
    const colList = nonPkCols.map(c => c.column_name).join(', ');

    const lines = rowsResult.rows.map(item => {
      const valueList = nonPkCols
        .map(c => formatValue(item[c.column_name], c.data_type))
        .join(', ');
      return (
        `INSERT INTO ${dbSchema}.${tableName}\n` +
        `  (${colList})\n` +
        `VALUES\n` +
        `  (${valueList});`
      );
    });

    this.logger.log(`[generateTableSection] Generated ${lines.length} INSERT statements for ${tableName}, app_code: ${appCode}`);
    return `-- ${tableName}\n` + lines.join('\n');
  }

  private async generateTableSectionAll(
    pgClient: any,
    dbSchema: string,
    tableName: string,
    pkColumn: string,
  ): Promise<string> {
    const esc = (v: any) => (v == null ? '' : String(v)).replace(/'/g, "''");

    const formatValue = (val: any, dataType: string): string => {
      if (val === null || val === undefined) {
        if (
          dataType === 'json' || dataType === 'jsonb' ||
          dataType === 'boolean' || dataType === 'date' ||
          dataType === 'integer' || dataType === 'bigint' ||
          dataType === 'smallint' || dataType === 'numeric' ||
          dataType === 'real' || dataType === 'double precision' ||
          dataType.includes('timestamp')
        ) return 'NULL';
        return `''`;
      }
      if (val instanceof Date) {
        return isNaN(val.getTime()) ? 'NULL' : `'${val.toISOString().slice(0, -1)}'`;
      }
      if (typeof val === 'object') {
        try { return `'${JSON.stringify(val).replace(/'/g, "''")}'`; }
        catch { return 'NULL'; }
      }
      if (dataType.includes('timestamp') || dataType === 'date') {
        try {
          const d = new Date(String(val));
          return isNaN(d.getTime()) ? 'NULL' : `'${d.toISOString().slice(0, -1)}'`;
        } catch { return 'NULL'; }
      }
      if (dataType === 'json' || dataType === 'jsonb') {
        const str = String(val).trim();
        return str ? `'${str.replace(/'/g, "''")}'` : 'NULL';
      }
      if (dataType === 'boolean') {
        if (val === true || val === 'true' || val === 't' || val === '1' || val === 1) return 'TRUE';
        if (val === false || val === 'false' || val === 'f' || val === '0' || val === 0) return 'FALSE';
        return 'NULL';
      }
      if (
        dataType === 'integer' || dataType === 'bigint' ||
        dataType === 'smallint' || dataType === 'numeric' ||
        dataType === 'real' || dataType === 'double precision'
      ) {
        const n = Number(val);
        return isNaN(n) ? 'NULL' : String(val);
      }
      return `'${esc(val)}'`;
    };

    const colsResult = await pgClient.query(
      `SELECT column_name, data_type
       FROM information_schema.columns
       WHERE table_schema = $1 AND table_name = $2
       ORDER BY ordinal_position`,
      [dbSchema, tableName]
    );
    const columns: Array<{ column_name: string; data_type: string }> = colsResult.rows;

    const rowsResult = await pgClient.query(
      `SELECT * FROM ${dbSchema}.${tableName}`
    );

    if (rowsResult.rows.length === 0) {
      this.logger.log(`[generateTableSectionAll] No records found in ${tableName}`);
      return '';
    }

    const nonPkCols = columns.filter(c => c.column_name !== pkColumn);
    const colList = nonPkCols.map(c => c.column_name).join(', ');

    const lines = rowsResult.rows.map(item => {
      const valueList = nonPkCols
        .map(c => formatValue(item[c.column_name], c.data_type))
        .join(', ');
      return (
        `INSERT INTO ${dbSchema}.${tableName}\n` +
        `  (${colList})\n` +
        `VALUES\n` +
        `  (${valueList});`
      );
    });

    this.logger.log(`[generateTableSectionAll] Generated ${lines.length} INSERT statements for ${tableName}`);
    return `-- ${tableName}\n` + lines.join('\n');
  }


  // async insertOrgMasterToPG(bldc,pgKeysFromExport,token: string): Promise<void> {

  //      let CATK = await this.splitcommonkey(bldc, 'CATK')
  //      let AFGK = await this.splitcommonkey(bldc, 'AFK')
  //      let AFK = await this.splitcommonkey(bldc, 'AFVK')

  //   const decodetoken = await this.jwtService.decode(token);
  //   const clientCode  = decodetoken?.client ;
  //   const orgMasterRaw = await this.redisService.getJsonData(pgKeysFromExport, clientCode);
  //   const orgMasterData: any[] = orgMasterRaw ? JSON.parse(orgMasterRaw) : [];
  //   this.logger.log(`orgMaster data fetched from Redis key: ${pgKeysFromExport}`);


  //   const { Client } = pg;
  //   const client = new Client({
  //     connectionString: process.env.DATABASE_URL
  //   });
  //   await client.connect();
  //   try {
  //     const query = `
  //       INSERT INTO tt001_torus202601.tam_opr_org_master
  //       (opr_om_id, org_grp_code, org_grp_name, org_grp_id, org, tenant_code, ag_code, app_code,
  //        trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, trs_status,
  //        trs_next_status, trs_process_id, trs_access_profile, trs_org_grp_code, trs_org_code,
  //        trs_role_grp_code, trs_role_code, trs_ps_grp_code, trs_ps_code, trs_sub_org_grp_code, trs_sub_org_code)
  //       VALUES(
  //         nextval('tt001_torus202601.tam_opr_org_master_opr_om_id_seq'::regclass),
  //         $1, $2, $3, $4, $5, $6, $7,
  //         CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP, '', '', '', '', '', '', '', '', '', '', '', '', ''
  //       )
  //     `;
  //     for (const item of orgMasterData) {
  //       const org_grp_code = item.orgGrpCode ;
  //       const org_grp_name = item.orgGrpName ;
  //       const org_grp_id   = item.orgGrpId   ;
  //       const org          = item.org        ;
  //       const tenant_code  = CATK;
  //       const ag_code      = AFGK;
  //       const app_code     = AFK;

  //       await client.query(query, [
  //         org_grp_code,
  //         org_grp_name,
  //         org_grp_id,
  //         org,
  //         tenant_code,
  //         ag_code,
  //         app_code,
  //       ]);
  //     }
  //     this.logger.log(`orgMaster data inserted into PostgreSQL`);
  //   } finally {
  //     await client.end();
  //   }
  // }

  async generateOrgDataScript(
    token: string,
    tenantCode?: string,
    appCode?: string,
    agCode?: string,
    pgClient?: any,
    dbSchema?: string,
    amdRows?: Array<{ full_key: string; data: any; trs_created_by?: string; trs_created_date?: any; trs_modified_by?: string; trs_modified_date?: any }>,
    deployId?: string | number,
  ): Promise<Buffer> {
    const decodetoken = await this.jwtService.decode(token);
    const resolvedTenantCode = tenantCode ?? decodetoken?.client ?? '';
    const resolvedAppCode = appCode ?? '';
    const resolvedAgCode = agCode ?? '';
    const resolvedDbSchema = dbSchema // ?? new URL(process.env.DATABASE_URL!).searchParams.get('schema') ?? 'public';

    const esc = (v: any) => (v == null ? '' : String(v)).replace(/'/g, "''");

    // Helper: fetch column metadata ordered by ordinal_position
    const getTableColumns = async (tableName: string): Promise<Array<{ column_name: string; data_type: string }>> => {
      const result = await pgClient.query(
        `SELECT column_name, data_type
       FROM information_schema.columns
       WHERE table_schema = $1
         AND table_name   = $2
       ORDER BY ordinal_position`,
        [resolvedDbSchema, tableName]
      );
      return result.rows;
    };

    // Helper: format a single cell value based on its PostgreSQL data_type
    const formatValue = (val: any, dataType: string): string => {


      if (val === null || val === undefined) {
        if (
          dataType === 'json' || dataType === 'jsonb' ||
          dataType === 'boolean' || dataType === 'date' ||
          dataType === 'integer' || dataType === 'bigint' ||
          dataType === 'smallint' || dataType === 'numeric' ||
          dataType === 'real' || dataType === 'double precision' ||
          dataType.includes('timestamp')
        ) return 'NULL';
        return `''`;
      }


      if (val instanceof Date) {
        return isNaN(val.getTime()) ? 'NULL' : `'${val.toISOString().slice(0, -1)}'`;
      }


      if (typeof val === 'object') {
        try {
          return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
        } catch {
          return 'NULL';
        }
      }


      if (dataType.includes('timestamp') || dataType === 'date') {
        try {
          const d = new Date(String(val));
          return isNaN(d.getTime()) ? 'NULL' : `'${d.toISOString().slice(0, -1)}'`;
        } catch {
          return 'NULL';
        }
      }


      if (dataType === 'json' || dataType === 'jsonb') {
        const str = String(val).trim();
        return str ? `'${str.replace(/'/g, "''")}'` : 'NULL';
      }


      if (dataType === 'boolean') {
        if (val === true || val === 'true' || val === 't' || val === '1' || val === 1) return 'TRUE';
        if (val === false || val === 'false' || val === 'f' || val === '0' || val === 0) return 'FALSE';
        return 'NULL';
      }


      if (
        dataType === 'integer' || dataType === 'bigint' ||
        dataType === 'smallint' || dataType === 'numeric' ||
        dataType === 'real' || dataType === 'double precision'
      ) {
        const n = Number(val);
        return isNaN(n) ? 'NULL' : String(val);
      }


      return `'${esc(val)}'`;
    };


    const buildInsertLines = (
      tableName: string,
      columns: Array<{ column_name: string; data_type: string }>,
      rows: any[],
      pkColumn: string,
    ): string[] => {
      const nonPkCols = columns.filter(c => c.column_name !== pkColumn);
      const colList = nonPkCols.map(c => c.column_name).join(', ');

      return rows.map(item => {
        const valueList = nonPkCols
          .map(c => formatValue(item[c.column_name], c.data_type))
          .join(', ');
        return (
          `INSERT INTO ${resolvedDbSchema}.${tableName}\n` +
          `  (${colList})\n` +
          `VALUES\n` +
          `  (${valueList});`
        );
      });
    };

    const sections: string[] = [];

    // ── tam_opr_org_master ──────────────────────────────────────
    const orgMasterCols = await getTableColumns('tam_opr_org_master');
    const orgMasterResult = await pgClient.query(
      `SELECT * FROM ${resolvedDbSchema}.tam_opr_org_master WHERE app_code = $1 AND ag_code = $2 AND tenant_code = $3`,
      [resolvedAppCode, resolvedAgCode, resolvedTenantCode]
    );
    const orgMasterLines = buildInsertLines('tam_opr_org_master', orgMasterCols, orgMasterResult.rows, 'opr_om_id');
    if (orgMasterLines.length > 0) {
      sections.push(`-- tam_opr_org_master\n` + orgMasterLines.join('\n'));
    }

    // ── tam_opr_org_matrix ──────────────────────────────────────
    const orgMatrixCols = await getTableColumns('tam_opr_org_matrix');
    const orgMatrixResult = await pgClient.query(
      `SELECT * FROM ${resolvedDbSchema}.tam_opr_org_matrix WHERE app_code = $1 AND ag_code = $2 AND tenant_code = $3`,
      [resolvedAppCode, resolvedAgCode, resolvedTenantCode]
    );
    const orgMatrixLines = buildInsertLines('tam_opr_org_matrix', orgMatrixCols, orgMatrixResult.rows, 'opr_mx_id');
    if (orgMatrixLines.length > 0) {
      sections.push(`-- tam_opr_org_matrix\n` + orgMatrixLines.join('\n'));
    }

    // ── tam_opr_access_profile ──────────────────────────────────
    const accessProfileCols = await getTableColumns('tam_opr_access_profile');
    const accessProfileResult = await pgClient.query(
      `SELECT * FROM ${resolvedDbSchema}.tam_opr_access_profile WHERE app_code = $1 AND ag_code = $2 AND tenant_code = $3`,
      [resolvedAppCode, resolvedAgCode, resolvedTenantCode]
    );
    const accessProfileLines = buildInsertLines('tam_opr_access_profile', accessProfileCols, accessProfileResult.rows, 'opr_ap_id');
    if (accessProfileLines.length > 0) {
      sections.push(`-- tam_opr_access_profile\n` + accessProfileLines.join('\n'));
    }

    // ── tam_app_deploy_dtl ───────────────────────────────────────
    const appDeployLines: string[] = [];
    if (pgClient && deployId) {
      const appDeployCols = await getTableColumns('tam_app_deploy_dtl');
      const appDeployResult = await pgClient.query(
        `SELECT * FROM ${resolvedDbSchema}.tam_app_deploy_dtl WHERE deploy_id = $1`,
        [deployId]
      );
      appDeployLines.push(...buildInsertLines('tam_app_deploy_dtl', appDeployCols, appDeployResult.rows, 'deploy_id'));
      if (appDeployLines.length > 0) {
        sections.push(`-- tam_app_deploy_dtl\n` + appDeployLines.join('\n'));
      }
    }

    // ── tam_amd_registry ───────────────────────────────────────
    const amdLines: string[] = [];
    if (amdRows && amdRows.length > 0) {
      for (const row of amdRows) {
        const parts = (row.full_key ?? '').split(':');
        const ck_code = esc(parts[1] ?? '');
        const fngk_code = esc(parts[3] ?? '');
        const fnk_code = esc(parts[5] ?? '');
        const catk_code = esc(parts[7] ?? '');
        const afgk_code = esc(parts[9] ?? '');
        const afk_code = esc(parts[11] ?? '');
        const afvk_code = esc(parts[13] ?? '');
        const afsk_code = esc(parts[14] ?? '');

        const dataVal = row.data == null
          ? 'NULL'
          : `'${(typeof row.data === 'string' ? row.data : JSON.stringify(row.data)).replace(/'/g, "''")}'`;

        const fmtTs = (val: any) => {
          if (val == null) return 'NULL';
          try { const d = new Date(String(val)); return isNaN(d.getTime()) ? 'NULL' : `'${d.toISOString().slice(0, -1)}'`; } catch { return 'NULL'; }
        };
        amdLines.push(
          `INSERT INTO ${resolvedDbSchema}.tam_amd_registry\n` +
          `  (full_key, ck_code, fngk_code, fnk_code, catk_code, afgk_code, afk_code, afvk_code, afsk_code, data, trs_created_by, trs_created_date, trs_modified_by, trs_modified_date)\n` +
          `VALUES\n` +
          `  ('${esc(row.full_key)}', '${ck_code}', '${fngk_code}', '${fnk_code}', '${catk_code}', '${afgk_code}', '${afk_code}', '${afvk_code}', '${afsk_code}', ${dataVal}, '${esc(row.trs_created_by ?? '')}', ${fmtTs(row.trs_created_date)}, '${esc(row.trs_modified_by ?? '')}', ${fmtTs(row.trs_modified_date)})\n` +
          `ON CONFLICT (full_key) DO UPDATE SET\n` +
          `  data = EXCLUDED.data,\n` +
          `  trs_modified_date = EXCLUDED.trs_modified_date;`
        );
      }
      sections.push(`-- tam_amd_registry\n` + amdLines.join('\n'));
    }

    const totalStatements = orgMasterLines.length + orgMatrixLines.length + accessProfileLines.length + appDeployLines.length + amdLines.length;
    this.logger.log(`[generateOrgDataScript] Generated PG script with ${totalStatements} total INSERT statements (${amdLines.length} AMD keys)`);

    const script = sections.join('\n\n');
    return Buffer.from(script, 'utf-8');
  }


  async insertOrgDataToPG(keys: string[], token: string): Promise<void> {
    const decodetoken = await this.jwtService.decode(token);
    const clientCode = decodetoken?.client;

    await connectToRedis();

    const orgMasterKey = keys.find(k => k.endsWith(':orgMaster')) ?? '';
    const orgMatrixKey = keys.find(k => k.endsWith(':orgMatrix')) ?? '';
    const templateKey = keys.find(k => k.endsWith(':securityTemplate')) ?? '';


    const refKey = orgMasterKey || orgMatrixKey || templateKey;
    const CATK = await this.splitcommonkey(refKey, 'CATK');
    const AFGK = await this.splitcommonkey(refKey, 'AFGK');
    const AFK = await this.splitcommonkey(refKey, 'AFK');

    const { Client } = pg;
    const client = new Client({ connectionString: process.env.DATABASE_URL });

    try {
      await client.connect();

      const orgMasterRaw = orgMasterKey ? await this.redisService.getJsonData(orgMasterKey, clientCode) : null;
      const orgMasterData: any[] = orgMasterRaw ? JSON.parse(orgMasterRaw) : [];
      this.logger.log(`orgMaster fetched from Redis key: ${orgMasterKey}`);

      for (const item of orgMasterData) {
        await client.query(`
        INSERT INTO tt001_torus202601.tam_opr_org_master
        (opr_om_id, org_grp_code, org_grp_name, org_grp_id, org, tenant_code, ag_code, app_code,
         trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, trs_status,
         trs_next_status, trs_process_id, trs_access_profile, trs_org_grp_code, trs_org_code,
         trs_role_grp_code, trs_role_code, trs_ps_grp_code, trs_ps_code, trs_sub_org_grp_code, trs_sub_org_code)
        VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7,
          CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP, '', '', '', '', '', '', '', '', '', '', '', '', '')
      `, [
          item.orgGrpCode ?? '',
          item.orgGrpName ?? '',
          item.orgGrpId ?? '',
          item.org ? JSON.stringify(item.org) : '',
          CATK ?? '', AFGK ?? '', AFK ?? '',
        ]);
      }
      this.logger.log(`orgMaster inserted into tt001_torus202601.tam_opr_org_master`);


      const orgMatrixRaw = orgMatrixKey ? await this.redisService.getJsonData(orgMatrixKey, clientCode) : null;
      const orgMatrixData: any[] = orgMatrixRaw ? JSON.parse(orgMatrixRaw) : [];
      this.logger.log(`orgMatrix fetched from Redis key: ${orgMatrixKey}`);

      for (const item of orgMatrixData) {
        await client.query(`
        INSERT INTO tt001_torus202601.tam_opr_org_matrix
        (opr_mx_id, org_grp_code, org_grp_name, org_grp_id, src_id, org, tenant_code, ag_code, app_code,
         trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, trs_status,
         trs_next_status, trs_process_id, trs_access_profile, trs_org_grp_code, trs_org_code,
         trs_role_grp_code, trs_role_code, trs_ps_grp_code, trs_ps_code, trs_sub_org_grp_code, trs_sub_org_code,
         opr_om_id, trs_app_code, trs_locked_by, trs_locked_time)
        VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7, $8,
          CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP, '', '', '', '', '', '', '', '', '', '', '', '', '',
          $9, '', '', NULL)
      `, [
          item.orgGrpCode ?? '',
          item.orgGrpName ?? '',
          item.orgGrpId ?? '',
          item.srcId ?? '',
          item.org ? JSON.stringify(item.org) : '',
          CATK ?? '', AFGK ?? '', AFK ?? '',
          item.oprOmId ?? null,
        ]);
      }
      this.logger.log(`orgMatrix inserted into tt001_torus202601.tam_opr_org_matrix`);


      const templateRaw = templateKey ? await this.redisService.getJsonData(templateKey, clientCode) : null;
      const templateData: any[] = templateRaw ? JSON.parse(templateRaw) : [];
      this.logger.log(`securityTemplate fetched from Redis key: ${templateKey}`);
      for (const item of templateData) {

        await client.query(`
        INSERT INTO tt001_torus202601.tam_opr_access_profile
        (opr_ap_id, access_profile, dap, org_grp, users_cnt, role_unique_id, tenant_code, ag_code, app_code,
         trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, trs_status,
         trs_next_status, trs_process_id, trs_access_profile, trs_org_grp_code, trs_org_code,
         trs_role_grp_code, trs_role_code, trs_ps_grp_code, trs_ps_code, trs_sub_org_grp_code, trs_sub_org_code,
         opr_mx_id, trs_app_code, trs_locked_by, trs_locked_time)
        VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7, $8,
          CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP, '', '', '', '', '', '', '', '', '', '', '', '', '',
          $9, '', '', NULL)
      `, [
          item?.accessProfile,
          item?.dap,
          item?.orgGrp ? JSON.stringify(item.orgGrp) : '[]',
          item['no.ofusers'],
          item?.roleUniqueId,
          CATK,
          AFGK,
          AFK,
          item?.oprMxId,
        ]);
      }
      this.logger.log(`securityTemplate inserted into tt001_torus202601.tam_opr_access_profile`);
      console.log(`Org data insertion completed successfully`);

    } finally {
      try { await client.end(); } catch { }
    }
  }

  async insertAmdKeys(input, token) {
    let pgClient
    try {

      let bldcKey = input?.bldcKey
      let appprefix = input?.appprefix
      let tenantprefix = input?.tenantprefix

      if (!bldcKey || !appprefix || !tenantprefix || !token) throw new CustomException('Invalid Payload', 400);

      let decodetoken = await this.jwtService.decode(token)
      let clientCode = decodetoken?.client

      let bldcjson = JSON.parse(await this.redisService.getJsonData(bldcKey, clientCode));
      if (!bldcjson) throw new CustomException(`${bldcKey} not found in redis`, 404)

      let findAllKeys: any = [bldcKey, appprefix, tenantprefix]

      await this.bldcFormatJson(bldcjson, findAllKeys, clientCode)
      findAllKeys = [...new Set(findAllKeys)];

      let allKeys = findAllKeys.filter(item => item.split(':').length <= 14);

      for (let item of allKeys) {
        findAllKeys.push(...await this.redisService.getKeys(item, clientCode));
      }

      let connectedKeys = await this.getConnectedKeys(findAllKeys, clientCode)
      findAllKeys = [...new Set([...findAllKeys, ...connectedKeys])];

      if (findAllKeys?.length > 0) {
        const { Client } = pg;
        pgClient = new Client({ connectionString: process.env.DATABASE_URL });
        await pgClient.connect();
        let response = await this.generateAmdKeyDataScript(pgClient, findAllKeys, clientCode)
        await pgClient.end();
        if (response == 'success') return { message: 'AMD Keys inserted into PostgreSQL' };
        else return { message: 'Some keys were not inserted into PostgreSQL' };
      } else {
        return 'No keys found'
      }
    } catch (error: any) {
      if (pgClient && pgClient._connected) {
        await pgClient.end();
      }
      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  async getConnectedKeys(AllKeys, clientCode) {
    try {

      let DfPfKeys = AllKeys.filter(item => (item.includes(':FNK:PF-PFD:') || item.includes(':FNK:DF-DFD:')) && item.endsWith(':NDP'));
      let DoPoKeys = AllKeys.filter(item => (item.includes(':FNK:PF-PFD:') || item.includes(':FNK:DF-DFD:')) && (item.endsWith(':DO') || item.endsWith(':PO')));
      let connectedKeysSet = new Set();

      for (let i = 0; i < DfPfKeys.length; i++) {
        let ndpData = JSON.parse(await this.redisService.getJsonData(DfPfKeys[i], clientCode)) || {};

        for (let value of Object.values(ndpData)) {
          if (value?.['apiKey']?.endsWith(':NDP')) {
            let apiKey = value['apiKey'].split(':NDP')[0];
            let allApiKeys = await this.redisService.getKeys(apiKey, clientCode);
            allApiKeys.forEach(k => connectedKeysSet.add(k));
          }
        }
      }

      for (let j = 0; j < DoPoKeys.length; j++) {
        let poData = JSON.parse(await this.redisService.getJsonData(DoPoKeys[j], clientCode));
        if (poData) {
          let ruleKeys = poData?.mappedData?.artifact?.rule?.rulekey
          if (ruleKeys?.length > 0) {
            for (let rulekey of ruleKeys) {
              let allRuleKeys = await this.redisService.getKeys(rulekey, clientCode)
              connectedKeysSet = new Set([...connectedKeysSet, ...allRuleKeys]);
            }
          }
          let nodes = poData?.mappedData?.artifact?.node
          if (nodes?.length > 0) {
            let orchesNode = nodes.filter(item => item?.nodeType == "humantasknode")
            if (orchesNode?.length > 0) {
              for (let item of orchesNode) {
                if (item?.ifo?.length > 0) {
                  for (let i of item?.ifo) {
                    if (i?.variableType == "ProcessVariable" && i?.type == "pfrule") {
                      let allIfoKeys = await this.redisService.getKeys(i.value, clientCode)
                      connectedKeysSet = new Set([...connectedKeysSet, ...allIfoKeys]);
                    }
                  }
                }
              }
            }
          }
        }
      }

      const connectedKeys = Array.from(connectedKeysSet);
      return connectedKeys;

    } catch (error) {
      console.error('error:', error);
      throw error;
    }
  }

  async getTargetKey(data, connectedKeysSet) {
    try {
      if (data && data.length > 0) {
        for (var a = 0; a < data.length; a++) {
          if (data[a].key) {
            if (data[a].key.includes('|')) {
              data[a].key = data[a].key.split('|')[0]
            }
            connectedKeysSet.add(data[a].key)
          }
          if (data[a].targetKey?.length > 0) {
            for (let i = 0; i < data[a].targetKey.length; i++) {
              if (data[a].targetKey[i].includes('|')) {
                data[a].targetKey[i] = data[a].targetKey[i].split('|')[0]
              }
              connectedKeysSet.add(data[a].targetKey[i])
            }
          }
          if (data[a].children?.length > 0) {
            this.getTargetKey(data[a].children, connectedKeysSet);
          }
        }
      }
    } catch (error: any) {
      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  async generateAmdKeyDataScript(pgClient: any, findAllKeys: string[], clientCode: string): Promise<any> {
    try {
      const DbSchema = await this.tenantContextService.getSchema() //.env.POSTGRES_SCHEMANAME;
      const tableName = 'tam_amd_registry';
     
      if (!pgClient || !findAllKeys?.length) return;

      // const auditCols = ['id', 'trs_created_by', 'trs_created_date', 'trs_modified_by', 'trs_modified_date'];

      const auditCols = [
        'full_key',
        'ck_code',
        'fngk_code',
        'fnk_code',
        'catk_code',
        'afgk_code',
        'afk_code',
        'afvk_code',
        'afsk_code',
        'data'
      ];

      const getTableColumns = async (tableName: string) => {
        
        await pgClient.query(`
          CREATE SCHEMA IF NOT EXISTS "${DbSchema}";

          CREATE TABLE IF NOT EXISTS "${DbSchema}"."${tableName}" (
            id bigserial NOT NULL,
            full_key text NOT NULL,
            ck_code varchar(50) NULL,
            fngk_code varchar(20) NULL,
            fnk_code varchar(100) NULL,
            catk_code varchar(50) NULL,
            afgk_code varchar(50) NULL,
            afk_code varchar(150) NULL,
            afvk_code varchar(20) NULL,
            afsk_code varchar(50) NULL,
            "data" jsonb NULL,
            trs_created_date timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
            trs_created_by varchar(64) NULL,
            trs_modified_date timestamp(3) NULL,
            trs_modified_by varchar(64) NULL,
            trs_process_id varchar(64) NULL,
            trs_access_profile varchar(32) NULL,
            trs_org_grp_code varchar(16) NULL,
            trs_org_code varchar(16) NULL,
            trs_role_grp_code varchar(64) NULL,
            trs_role_code varchar(64) NULL,
            trs_ps_grp_code varchar(64) NULL,
            trs_ps_code varchar(64) NULL,
            trs_sub_org_grp_code varchar(16) NULL,
            trs_sub_org_code varchar(16) NULL,
            trs_locked_by varchar(64) NULL,
            trs_locked_time timestamp(3) NULL,
            trs_tenant_id varchar(16) NOT NULL DEFAULT '00000'::character varying,
            trs_app_code varchar(16) NOT NULL DEFAULT '00000'::character varying,
            trs_product_code varchar(16) NOT NULL DEFAULT '00000_00000'::character varying,
            trs_event_process_status varchar(64) NULL,
            trs_event_status varchar(64) NULL,
            trs_token_id varchar(32) NULL,
            trs_prev_process_code varchar(128) NULL,
            trs_prev_status varchar(64) NULL,
            trs_prev_process_status varchar(32) NULL,
            trs_process_code varchar(128) NULL,
            trs_status varchar(64) NULL,
            trs_process_status varchar(32) NULL,
            trs_next_process_code varchar(128) NULL,
            trs_next_status varchar(64) NULL,
            trs_next_process_status varchar(32) NULL,
            trs_version varchar(16) NULL,
            CONSTRAINT ${tableName}_pkey PRIMARY KEY (id)
          );
          CREATE UNIQUE INDEX IF NOT EXISTS ${tableName}_full_key_key ON "${DbSchema}"."${tableName}" USING btree (full_key);`
        )        
        
        const { rows } = await pgClient.query(
          `SELECT column_name
         FROM information_schema.columns
         WHERE table_schema = $1 AND table_name = $2
         ORDER BY ordinal_position`,
          [DbSchema, tableName]
        );       
       
        return rows.map(r => r.column_name);
      };

      const columns = await getTableColumns(tableName);

      // const usableCols = columns.filter(col => !auditCols.includes(col));
      const usableCols = columns.filter(col => auditCols.includes(col));

      let successCount = 0;
      let validKeysCount = 0;

      for (const item of findAllKeys) {
        const keys = item.split(':');
        if (keys.length <= 14) continue;

        validKeysCount++;

        const redisData = JSON.parse(await this.redisService.getJsonData(item, clientCode));

        const valueMap: any = {
          full_key: item,
          ck_code: keys[1],
          fngk_code: keys[3],
          fnk_code: keys[5],
          catk_code: keys[7],
          afgk_code: keys[9],
          afk_code: keys[11],
          afvk_code: keys[13],
          afsk_code: keys[14],
          data: JSON.stringify(redisData)
        };

        const values = usableCols.map(col => valueMap[col] ?? null);

        const colList = usableCols.join(', ');
        const placeholders = usableCols.map((_, i) => `$${i + 1}`).join(', ');

        const updateSet = usableCols
          .filter(col => col !== 'full_key') // avoid updating conflict key
          .map((col, i) => `${col} = EXCLUDED.${col}`)
          .join(', ');

        const query = `
        INSERT INTO "${DbSchema}".${tableName}
        (${colList}, trs_created_by, trs_created_date, trs_modified_by, trs_modified_date)
        VALUES (${placeholders}, '', CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP)
        ON CONFLICT (full_key)
        DO UPDATE SET
          ${updateSet},
          trs_modified_by = '',
          trs_modified_date = CURRENT_TIMESTAMP
      `;

        const result = await pgClient.query(query, values);

        if (result.rowCount > 0) successCount++;
      }

      return validKeysCount === successCount ? 'success' : 'partial';
    } catch (error) {
      console.error('Error in generateAmdKeyDataScript:', error);
      throw error;
    }
  }

  async bldcFormatJson(bldcjson, importarr, client) {
    try {

      //For Web
      let webArtifacts = bldcjson?.webArtifacts;
      if (webArtifacts && webArtifacts.length > 0) {
        this.logger.log('Web Artifacts');
        for (let w = 0; w < webArtifacts.length; w++) {
          if (webArtifacts[w].type == 'group') {
            let items = webArtifacts[w].items;
            if (items && items.length > 0) {
              await this.itemKeyChange(
                items,
                importarr,
                client,
              );
            }
          } else if (webArtifacts[w].type == 'item') {
            if (
              webArtifacts[w].keys &&
              Object.keys(webArtifacts[w].keys).length > 0
            ) {
              if (!webArtifacts[w]?.static || webArtifacts[w]?.static != true) {
                let oldWebArtifactKey = webArtifacts[w].keys.uf;
                if (oldWebArtifactKey.includes('|')) {
                  oldWebArtifactKey = oldWebArtifactKey.split('|')[0]
                }
                importarr.push(oldWebArtifactKey)
                //Copy UO set
                if (
                  await this.redisService.exist(
                    oldWebArtifactKey + ':UO',
                    client,
                  )
                ) {
                  await this.uoChangeKey(
                    oldWebArtifactKey,
                    importarr,
                    client,
                  );

                }
              }
            }
          }
        }
      }

      //For Mobile
      let mobileArtifacts = bldcjson?.mobileArtifacts;
      if (mobileArtifacts) {
        this.logger.log('Mobile Artifacts');
        let drawerKeys = mobileArtifacts.drawer;
        let navBarKeys = mobileArtifacts.navBar;
        if (drawerKeys && drawerKeys.length > 0) {
          for (let w = 0; w < drawerKeys.length; w++) {
            if (drawerKeys[w].type == 'group') {
              let items = drawerKeys[w].items;
              if (items && items.length > 0) {
                await this.itemKeyChange(
                  items,
                  importarr,
                  client,
                );
              }
            } else if (drawerKeys[w].type == 'item') {
              if (
                drawerKeys[w].keys &&
                Object.keys(drawerKeys[w].keys).length > 0
              ) {
                if (!drawerKeys[w]?.static || drawerKeys[w]?.static != true) {
                  let drawerUfKey = drawerKeys[w].keys.uf;
                  if (drawerUfKey.includes('|')) {
                    drawerUfKey = drawerUfKey.split('|')[0]
                  }
                  importarr.push(drawerUfKey)
                  //Copy UO set
                  if (
                    await this.redisService.exist(drawerUfKey + ':UO', client)
                  ) {
                    await this.uoChangeKey(
                      drawerUfKey,
                      importarr,
                      client,
                    );

                  }
                }
              }
            }
          }
        }

        if (navBarKeys && navBarKeys.length > 0) {
          for (let w = 0; w < navBarKeys.length; w++) {
            if (navBarKeys[w].type == 'group') {
              let items = navBarKeys[w].items;
              if (items && items.length > 0) {
                await this.itemKeyChange(
                  items,
                  importarr,
                  client
                );
              }
            } else if (navBarKeys[w].type == 'item') {
              if (
                navBarKeys[w].keys &&
                Object.keys(navBarKeys[w].keys).length > 0
              ) {
                if (!navBarKeys[w]?.static || navBarKeys[w]?.static != true) {
                  let oldNavBarKey = navBarKeys[w].keys.uf;
                  if (oldNavBarKey.includes('|')) {
                    oldNavBarKey = oldNavBarKey.split('|')[0]
                  }
                  importarr.push(oldNavBarKey)
                  //Copy UO set
                  if (
                    await this.redisService.exist(oldNavBarKey + ':UO', client)
                  ) {
                    await this.uoChangeKey(
                      oldNavBarKey,
                      importarr,
                      client,
                    );

                  }
                }
              }
            }
          }
        }
      }

      //For ERD
      let erdKeys = bldcjson?.erdKeys;
      if (erdKeys && erdKeys.length) {
        for (let e = 0; e < erdKeys.length; e++) {
          importarr.push(erdKeys[e])
        }
      }

      //For API Keys
      let apiKeys = bldcjson?.apiKeys;

      let apiErdkeys = apiKeys?.['api-erd'];
      if (apiErdkeys && apiErdkeys.length > 0) {
        this.logger.log('API ERD Artifacts');
        for (let a = 0; a < apiErdkeys.length; a++) {
          let srcApiKey = apiErdkeys[a];
          importarr.push(srcApiKey)
        }
      }

      //For webOnBoarding
      let landingScreenKey = bldcjson?.webOnBoarding?.landingScreen;

      if (landingScreenKey) {
        const requiredKeys = [
          'CK:',
          ':FNGK:',
          ':FNK:',
          ':CATK:',
          ':AFGK:',
          ':AFK:',
          ':AFVK:',
        ];
        if (requiredKeys.every((key) => landingScreenKey.includes(key))) {
          this.logger.log('webOnBoarding');
          let oldLandingKey = landingScreenKey;
          importarr.push(oldLandingKey)
        }
      }

      //For mobileOnBoarding
      let mobileOnBoarding = bldcjson?.mobileOnBoarding?.onboardingScreen;

      if (mobileOnBoarding && mobileOnBoarding.length > 0) {
        this.logger.log('mobileOnBoarding');
        for (let m = 0; m < mobileOnBoarding.length; m++) {
          let srcOnBoardKey = mobileOnBoarding[m];
          importarr.push(srcOnBoardKey)
        }
      }

      //For DPD Key      
      if (bldcjson?.deploymentArtifactKey) {
        importarr.push(bldcjson.deploymentArtifactKey)
      }

      //For Setupkey
      this.logger.log('Setupkey');
      if (bldcjson?.setupKey) {
        importarr.push(bldcjson.setupKey)
      }

      if (bldcjson?.tenantKey) {
        importarr.push(bldcjson.tenantKey)
      }
      // console.log('importarr:', importarr);

      return importarr;
    } catch (error) {
      throw (error);
      // throw error;
    }
  }

  async uoChangeKey(UOKey, importarr, clientcode) {
    try {
      this.logger.log('UOChange Key started');
      let uojson = JSON.parse(
        await this.redisService.getJsonData(UOKey + ':UO', clientcode),
      );

      if (uojson && Object.keys(uojson).length > 0) {
        //DO key Source level
        if (uojson?.source && uojson?.source?.length > 0) {
          for (let i = 0; i < uojson.source.length; i++) {
            importarr.push(uojson.source[i].dfdKey)
          }
        }

        let pfartifact = uojson?.mappedData?.artifact;

        //PO target key Artifact level
        if (
          pfartifact &&
          pfartifact.events &&
          Object.keys(pfartifact.events).length > 0
        ) {
          let artifactEveSummary = pfartifact.events.eventSummary;
          if (
            artifactEveSummary != null &&
            Object.keys(artifactEveSummary).length > 0
          ) {
            await this.changeTargetKey(
              artifactEveSummary.children,
              clientcode,
              importarr,
            );
          }
        }

        let artifactMapper = pfartifact?.mapper;
        if (artifactMapper?.length > 0) {
          for (let item of artifactMapper) {
            if (item.sourceKey && item.sourceKey.length > 0) {
              for (let s = 0; s < item.sourceKey.length; s++) {
                if (item.sourceKey[s].includes('|')) {
                  item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                }
                importarr.push(item.sourceKey[s])
              }
            }
            if (item.targetKey.includes('|')) {
              item.targetKey = item.targetKey.split('|')[0]
            }
            importarr.push(item.targetKey)
          }
        }

        //Artifact Level reportData
        let artifactReportData = pfartifact?.reportData;
        if (artifactReportData?.length > 0) {
          for (let item of artifactReportData) {
            if (item.artifact.includes('|')) {
              item.artifact = item.artifact.split('|')[0]
            }
            importarr.push(item.artifact)
          }
        }

        //PO Node level
        if (pfartifact.node && pfartifact.node.length > 0) {
          for (let j = 0; j < pfartifact.node.length; j++) {
            let pfnodeEvents = pfartifact.node[j].events;
            if (pfnodeEvents && Object.keys(pfnodeEvents).length > 0) {
              var nodeEveSummary = pfnodeEvents.eventSummary;
              if (
                nodeEveSummary != null &&
                Object.keys(nodeEveSummary).length > 0
              ) {
                await this.changeTargetKey(
                  nodeEveSummary.children,
                  clientcode,
                  importarr
                );
              }
            }

            let pfnodeMapper = pfartifact?.node[j]?.mapper;
            if (pfnodeMapper?.length > 0) {
              for (let item of pfnodeMapper) {
                if (item.sourceKey && item.sourceKey.length > 0) {
                  for (let s = 0; s < item.sourceKey.length; s++) {
                    if (item.sourceKey[s].includes('|')) {
                      item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                    }
                    importarr.push(item.sourceKey[s])
                  }
                }
                if (item.targetKey.includes('|')) {
                  item.targetKey = item.targetKey.split('|')[0]
                }
                importarr.push(item.targetKey)
              }
            }

            //Node Level reportData
            let nodeReportData = pfartifact?.node[j]?.reportData;
            if (nodeReportData?.length > 0) {
              for (let item of nodeReportData) {
                if (item.artifact.includes('|')) {
                  item.artifact = item.artifact.split('|')[0]
                }
                importarr.push(item.artifact)
              }
            }

            //PO Object Elements level
            let pfObjectElements = pfartifact?.node[j]?.objElements;
            if (pfObjectElements && pfObjectElements.length > 0) {
              for (let k = 0; k < pfObjectElements.length; k++) {
                let pfobjEvents = pfObjectElements[k].events;
                if (
                  pfobjEvents != null &&
                  Object.keys(pfobjEvents).length > 0
                ) {
                  var ObjeventSummary = pfobjEvents.eventSummary;
                  if (
                    ObjeventSummary != null &&
                    Object.keys(ObjeventSummary).length > 0
                  ) {
                    await this.changeTargetKey(
                      ObjeventSummary.children,
                      clientcode,
                      importarr,
                    );
                  }
                }

                let pfobjMapper = pfObjectElements[k].mapper;
                if (pfobjMapper && pfobjMapper.length > 0) {
                  for (let item of pfobjMapper) {
                    if (item.sourceKey && item.sourceKey.length > 0) {
                      for (let s = 0; s < item.sourceKey.length; s++) {
                        if (item.sourceKey[s].includes('|')) {
                          item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                        }
                        importarr.push(item.sourceKey[s])
                      }
                    }
                    if (item.targetKey.includes('|')) {
                      item.targetKey = item.targetKey.split('|')[0]
                    }
                    importarr.push(item.targetKey)
                  }
                }

                //PO Object Elements reportData level
                let pfobjreportData = pfObjectElements[k].reportData;
                if (pfobjreportData && pfobjreportData.length > 0) {
                  for (let item of pfobjreportData) {
                    importarr.push(item?.artifact)
                  }
                }

              }
            }
          }
        }
        if (uojson.selectedTarget && Object.keys(uojson.selectedTarget).length > 0) {
          importarr.push(uojson.selectedTarget.path)
        }

        this.logger.log('UOChange Key completed');
        return importarr;
      }
    } catch (error) {
      throw (error);
    }
  }

  async itemKeyChange(
    items,
    importarr,
    client,
  ) {
    if (items && items.length > 0) {
      // let keysArr = []
      for (var i = 0; i < items.length; i++) {
        if (items[i].type == 'item') {
          if (items[i].keys && Object.keys(items[i].keys).length > 0) {
            if (!items[i]?.static || items[i]?.static != true) {
              let oldItemKey = items[i].keys.uf;
              if (oldItemKey.includes('|')) {
                oldItemKey = oldItemKey.split('|')[0]
              }
              importarr.push(oldItemKey)

              //Copy UO set
              if (await this.redisService.exist(oldItemKey + ':UO', client)) {
                await this.uoChangeKey(
                  oldItemKey,
                  importarr,
                  client,
                );
              }
            }
          }
        }
        if (items[i].type == 'group' && items[i].items.length > 0) {
          await this.itemKeyChange(
            items[i].items,
            importarr,
            client,
          );
        }
      }
    }
    return importarr;
  }

  async changeTargetKey(data, client, importarr) {
    try {

      if (data && data.length > 0) {
        for (let a = 0; a < data.length; a++) {

          if (data[a]?.key) {
            let Key = data[a].key
            if (Key.includes('|')) {
              Key = Key.split('|')[0]
            }
            if (!importarr.includes(Key)) {
              importarr.push(Key);
              if (Key.includes(':FNK:UF-UFW:')) {
                await this.uoChangeKey(Key, importarr, client);
              }
            }
          }
          if (data[a].targetKey) {
            let targetKey = data[a].targetKey;
            if (targetKey && targetKey.length > 0) {
              for (let t = 0; t < targetKey.length; t++) {
                if (targetKey[t].includes('|')) {
                  targetKey[t] = targetKey[t].split('|')[0]
                }
                if (!importarr.includes(targetKey[t])) {
                  importarr.push(targetKey[t])
                  if (targetKey[t].includes(':FNK:UF-UFW:')) {
                    await this.uoChangeKey(targetKey[t], importarr, client);
                  }
                }
              }
            }
          }
          if (data[a].hlr) {
            let params = data[a].hlr.params
            if (params?.length > 0) {
              for (let p = 0; p < params.length; p++) {
                let items = params[p]?.items
                if (items?.length > 0) {
                  for (let p = 0; p < items.length; p++) {
                    let payloadKey = items[p]?._payload?.key
                    if (payloadKey) {
                      if (payloadKey.includes('|')) {
                        payloadKey = payloadKey.split('|')[0]
                      }
                      if (!importarr.includes(payloadKey)) {
                        importarr.push(payloadKey)
                        if (payloadKey.includes(':FNK:UF-UFW:')) {
                          await this.uoChangeKey(payloadKey, importarr, client);
                        }
                      }
                    }
                    let selectionList = items[p]?.selectionList
                    if (selectionList?.length > 0) {
                      const requiredKeys = [
                        'CK:',
                        ':FNGK:',
                        ':FNK:',
                        ':CATK:',
                        ':AFGK:',
                        ':AFK:',
                        ':AFVK:',
                      ];
                      for (let s = 0; s < selectionList.length; s++) {
                        if (
                          requiredKeys.every((key) =>
                            selectionList[s].includes(key),
                          )
                        ) {
                          if (selectionList[s].includes('|')) {
                            selectionList[s] = selectionList[s].split('|')[0]
                          }
                          if (!importarr.includes(selectionList[s])) {
                            importarr.push(selectionList[s])
                            if (selectionList[s].includes(':FNK:UF-UFW:')) {
                              await this.uoChangeKey(selectionList[s], importarr, client);
                            }
                          }
                        }
                      }
                    }
                  }
                }

              }
            }
          }
          if (data[a].children?.length > 0) {
            await this.changeTargetKey(data[a].children, client, importarr);
          }
        }
      }
      return importarr;
    } catch (error) {
      // await this.throwGlobalException(error);
      throw error;
    }
  }


  // handle bldc and dpd data
  async handleBldcAndDpdData(deployData: any, redis: Redis) {
    try {
      let bldcJson = {
        webArtifacts: deployData.webartifacts,
        mobileArtifacts: deployData.mobileartifacts,
        apiKeys: deployData.apikeys,
        deploymentArtifactKey: deployData.deploymentartifactkey,
        mobileOnBoarding: deployData.mobileonboarding,
        webOnBoarding: deployData.webonboarding,
        docs: deployData.docs,
        setupKey: `CK:TGA:FNGK:SETUP:FNK:SF:CATK:${deployData.tenant_code}:AFGK:${deployData.ag_code}:AFK:${deployData.app_code}:AFVK:v1:appearance`,
        tenantKey: deployData.tenantkey,
        client: deployData.tenant_code
      }
      // this is to put bldc json in redis
      let bldcKey = deployData.build_key
      redis.call('JSON.SET', bldcKey, '$', JSON.stringify(bldcJson));
      // update the dpd diagram's ndp equivalent key in pg so that
      //  in new environment updated values only available
      let dpdKey = deployData.deploymentartifactkey;
      let dpdDataInDeployData = deployData.deploymentartifactkeyvalue?.data;
      //sample dpdKey => CK:CT010:FNGK:AF:FNK:CDF-DPD:CATK:AG001:AFGK:A001:AFK:defaultDPD:AFVK:v1
      let dpdDataInPg = await this.getPrismaClient().torus_amd_registry.findFirst({
        where: {
          full_key: `${dpdKey}:NDP`,
        },
      })

      if (dpdDataInPg && dpdDataInDeployData) {
        const nodeId = Object.keys(dpdDataInPg.data as Record<string, unknown>)[0];
        const updatedEncryptedDpdData = {
          [nodeId]: encrypt(dpdDataInDeployData)
        }
        await this.getPrismaClient().torus_amd_registry.update({
          where: {
            full_key: `${dpdKey}:NDP`,
          },
          data: {
            data: updatedEncryptedDpdData,
          },
        });
      }

    } catch (error: any) {
      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  //REDIS SYNC

  async redisSync(input, token) {
    let pgClient
    try {

      let deploy_id = input?.deploy_id
      if (!deploy_id || !token) throw new CustomException('Invalid Payload', 400)

      let decodetoken = await this.jwtService.decode(token)
      let clientCode = decodetoken?.client

      let DbSchema = await this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME;
      if (!DbSchema || !process.env.DATABASE_URL) throw new CustomException('DB url/schema not found', 400)
      let { Client } = pg;
      pgClient = new Client({ connectionString: process.env.DATABASE_URL, application_name: `tam_service`, });
      await pgClient.connect();

      let deploy_result = await pgClient.query(`SELECT * from "${DbSchema}".tam_app_deploy_dtl where deploy_id = ${deploy_id}`)
      if (!deploy_result?.rows[0]) throw new CustomException(`Data not found for this deploy_id ${deploy_id}`, 400)

      let deployData = deploy_result.rows[0]
      let full_appprefix = deployData.setupkeyprefix.appprefix.replace(/\*/g, '%')
      let findAllKeys: any = [deployData.build_key, full_appprefix, deployData.setupkeyprefix.tenantprefix]
      let bldcJson = {
        webArtifacts: deployData.webartifacts,
        mobileArtifacts: deployData.mobileartifacts,
        apiKeys: deployData.apikeys,
        deploymentArtifactKey: deployData.deploymentartifactkey,
        mobileOnBoarding: deployData.mobileonboarding,
        webOnBoarding: deployData.webonboarding,
        docs: deployData.docs,
        setupKey: deployData.setupappereancekey,
        tenantKey: deployData.tenantkey,
        client: deployData.tenant_code
      }
      let dpdValue = deployData.deploymentartifactkeyvalue
      if (!dpdValue) throw new CustomException(`value not found for ${deployData.deploymentartifactkey}`, 400)
      let redisconfig = dpdValue?.data?.data?.amdPersistence?.redis

      let redis: Redis | null = null;
      let host = redisconfig.REDIS_HOST
      let port = parseInt(redisconfig.REDIS_PORT);
      // console.log(host,port);
      if (!host || !port) throw new CustomException(`Invalid Redis Credentials`, 400)

      if (!redis) {
        redis = new Redis({
          host: host,
          port: port,
        }).on('error', (err) => {
          console.log('Redis Client Error', err);
          throw err;
        });
      }
      await this.handleBldcAndDpdData(deployData, redis)
      await this.PgbldcFormatJson(pgClient, bldcJson, findAllKeys, clientCode)
      findAllKeys = [...new Set(findAllKeys)];

      let allKeys = findAllKeys.filter(item => item.split(':').length <= 14);

      for (let item of allKeys) {
        let result = await pgClient.query(`SELECT full_key from "${DbSchema}".tam_amd_registry where full_key LIKE '${item}%'`)
        let Keys = result?.rows?.map(row => row.full_key) || []
        findAllKeys.push(...Keys)
      }

      let connectedKeys = await this.PgGetConnectedKeys(pgClient, findAllKeys, clientCode)
      findAllKeys = [...new Set([...findAllKeys, ...connectedKeys])];
      let redisResults
      if (findAllKeys?.length > 0) {
        let result = await pgClient.query(
          `SELECT full_key, data FROM "${DbSchema}".tam_amd_registry
          WHERE full_key = ANY($1)`, [findAllKeys]
        )
        await pgClient.end();
        if (result?.rows?.length > 0) {
          redisResults = await Promise.allSettled(
            result.rows.map(row =>
              redis.call('JSON.SET', row.full_key, '$', JSON.stringify(row.data))
            )
          )
        }else{
          throw new CustomException(`Data not found in tam_amd_registry`, 400)
        }
        // let successKeys = [], failedKeys = []
        let successKeys: string[] = []; 
        let failedKeys: { key: string; error: any }[] = [];
        
        if(redisResults?.length > 0){ 
          redisResults.forEach((res, index) => {
            let key = result.rows[index].full_key
            if (res.status === 'fulfilled') {
              successKeys.push(key)
            } else {
              failedKeys.push({
                key,
                error: res.reason
              })
            }
          })
        }

        if(successKeys.length > 0){
          return { message: 'AMD Keys successfully inserted into Redis' };
        }else if (failedKeys.length == 0 || failedKeys.length > 0) {
          return { message: 'AMD Keys failed to insert into Redis', keys: failedKeys };
        }
      }


    } catch (error: any) {
      console.log('error', error);

      if (pgClient && pgClient._connected) {
        await pgClient.end();
      }
      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  async PgGetConnectedKeys(pgClient, AllKeys, clientCode) {
    try {

      let DfPfKeys = AllKeys.filter(item => (item.includes(':FNK:PF-PFD:') || item.includes(':FNK:DF-DFD:')) && item.endsWith(':NDP'));
      let DoPoKeys = AllKeys.filter(item => (item.includes(':FNK:PF-PFD:') || item.includes(':FNK:DF-DFD:')) && (item.endsWith(':DO') || item.endsWith(':PO')));
      let connectedKeysSet = new Set();
      const DbSchema = await this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME;

      for (let i = 0; i < DfPfKeys.length; i++) {

        let result = await pgClient.query(`SELECT data from "${DbSchema}".tam_amd_registry where full_key = '${DfPfKeys[i]}'`)
        let ndpData = result?.rows[0]?.data || {}

        for (let value of Object.values(ndpData)) {
          if (value?.['apiKey']?.endsWith(':NDP')) {
            let apiKey = value['apiKey'].split(':NDP')[0];
            let allApiKeys = await pgClient.query(`SELECT full_key from "${DbSchema}".tam_amd_registry where full_key LIKE '${apiKey}%'`)

            allApiKeys = allApiKeys?.rows?.map(row => row.full_key) || []
            allApiKeys.forEach(k => connectedKeysSet.add(k));
          }
        }
      }

      for (let j = 0; j < DoPoKeys.length; j++) {

        let result = await pgClient.query(`SELECT data from "${DbSchema}".tam_amd_registry where full_key = '${DoPoKeys[j]}'`)
        let poData = result?.rows[0]?.data || {}

        if (poData) {
          let ruleKeys = poData?.mappedData?.artifact?.rule?.rulekey
          if (ruleKeys?.length > 0) {
            for (let rulekey of ruleKeys) {
              let allRuleKeys = await pgClient.query(`SELECT full_key from "${DbSchema}".tam_amd_registry where full_key LIKE '${rulekey}%'`)

              allRuleKeys = allRuleKeys?.rows?.map(row => row.full_key) || []
              connectedKeysSet = new Set([...connectedKeysSet, ...allRuleKeys]);
            }
          }
          let nodes = poData?.mappedData?.artifact?.node
          if (nodes?.length > 0) {
            let orchesNode = nodes.filter(item => item?.nodeType == "humantasknode")
            if (orchesNode?.length > 0) {
              for (let item of orchesNode) {
                if (item?.ifo?.length > 0) {
                  for (let i of item?.ifo) {
                    if (i?.variableType == "ProcessVariable" && i?.type == "pfrule") {
                      let allIfoKeys = await pgClient.query(`SELECT full_key from "${DbSchema}".tam_amd_registry where full_key LIKE '${i.value}%'`)

                      allIfoKeys = allIfoKeys?.rows?.map(row => row.full_key) || []
                      connectedKeysSet = new Set([...connectedKeysSet, ...allIfoKeys]);
                    }
                  }
                }
              }
            }
          }
        }
      }

      const connectedKeys = Array.from(connectedKeysSet);
      return connectedKeys;

    } catch (error) {
      console.error('error:', error);
      throw error;
    }
  }

  async PgbldcFormatJson(pgClient, bldcjson, importarr, client) {
    try {

      //For Web
      let webArtifacts = bldcjson?.webArtifacts;
      if (webArtifacts && webArtifacts.length > 0) {
        this.logger.log('Web Artifacts');
        for (let w = 0; w < webArtifacts.length; w++) {
          if (webArtifacts[w].type == 'group') {
            let items = webArtifacts[w].items;
            if (items && items.length > 0) {
              await this.PgitemKeyChange(
                pgClient,
                items,
                importarr,
                client,
              );
            }
          } else if (webArtifacts[w].type == 'item') {
            if (
              webArtifacts[w].keys &&
              Object.keys(webArtifacts[w].keys).length > 0
            ) {
              if (!webArtifacts[w]?.static || webArtifacts[w]?.static != true) {
                let oldWebArtifactKey = webArtifacts[w].keys.uf;
                if (oldWebArtifactKey.includes('|')) {
                  oldWebArtifactKey = oldWebArtifactKey.split('|')[0]
                }
                importarr.push(oldWebArtifactKey)
                //Copy UO set                
                await this.PgUoChangeKey(
                  pgClient,
                  oldWebArtifactKey,
                  importarr,
                  client,
                );

              }
            }
          }
        }
      }

      //For Mobile
      let mobileArtifacts = bldcjson?.mobileArtifacts;
      if (mobileArtifacts) {
        this.logger.log('Mobile Artifacts');
        let drawerKeys = mobileArtifacts.drawer;
        let navBarKeys = mobileArtifacts.navBar;
        if (drawerKeys && drawerKeys.length > 0) {
          for (let w = 0; w < drawerKeys.length; w++) {
            if (drawerKeys[w].type == 'group') {
              let items = drawerKeys[w].items;
              if (items && items.length > 0) {
                await this.PgitemKeyChange(
                  pgClient,
                  items,
                  importarr,
                  client,
                );
              }
            } else if (drawerKeys[w].type == 'item') {
              if (
                drawerKeys[w].keys &&
                Object.keys(drawerKeys[w].keys).length > 0
              ) {
                if (!drawerKeys[w]?.static || drawerKeys[w]?.static != true) {
                  let drawerUfKey = drawerKeys[w].keys.uf;
                  if (drawerUfKey.includes('|')) {
                    drawerUfKey = drawerUfKey.split('|')[0]
                  }
                  importarr.push(drawerUfKey)
                  //Copy UO set                 
                  await this.PgUoChangeKey(
                    pgClient,
                    drawerUfKey,
                    importarr,
                    client,
                  );

                }
              }
            }
          }
        }

        if (navBarKeys && navBarKeys.length > 0) {
          for (let w = 0; w < navBarKeys.length; w++) {
            if (navBarKeys[w].type == 'group') {
              let items = navBarKeys[w].items;
              if (items && items.length > 0) {
                await this.PgitemKeyChange(
                  pgClient,
                  items,
                  importarr,
                  client
                );
              }
            } else if (navBarKeys[w].type == 'item') {
              if (
                navBarKeys[w].keys &&
                Object.keys(navBarKeys[w].keys).length > 0
              ) {
                if (!navBarKeys[w]?.static || navBarKeys[w]?.static != true) {
                  let oldNavBarKey = navBarKeys[w].keys.uf;
                  if (oldNavBarKey.includes('|')) {
                    oldNavBarKey = oldNavBarKey.split('|')[0]
                  }
                  importarr.push(oldNavBarKey)
                  //Copy UO set                  
                  await this.PgUoChangeKey(
                    pgClient,
                    oldNavBarKey,
                    importarr,
                    client,
                  );

                }
              }
            }
          }
        }
      }

      //For ERD
      let erdKeys = bldcjson?.erdKeys;
      if (erdKeys && erdKeys.length) {
        for (let e = 0; e < erdKeys.length; e++) {
          importarr.push(erdKeys[e])
        }
      }

      //For API Keys
      let apiKeys = bldcjson?.apiKeys;

      let apiErdkeys = apiKeys?.['api-erd'];
      if (apiErdkeys && apiErdkeys.length > 0) {
        this.logger.log('API ERD Artifacts');
        for (let a = 0; a < apiErdkeys.length; a++) {
          let srcApiKey = apiErdkeys[a];
          importarr.push(srcApiKey)
        }
      }

      //For webOnBoarding
      let landingScreenKey = bldcjson?.webOnBoarding?.landingScreen;

      if (landingScreenKey) {
        const requiredKeys = [
          'CK:',
          ':FNGK:',
          ':FNK:',
          ':CATK:',
          ':AFGK:',
          ':AFK:',
          ':AFVK:',
        ];
        if (requiredKeys.every((key) => landingScreenKey.includes(key))) {
          this.logger.log('webOnBoarding');
          let oldLandingKey = landingScreenKey;
          importarr.push(oldLandingKey)
        }
      }

      //For mobileOnBoarding
      let mobileOnBoarding = bldcjson?.mobileOnBoarding?.onboardingScreen;

      if (mobileOnBoarding && mobileOnBoarding.length > 0) {
        this.logger.log('mobileOnBoarding');
        for (let m = 0; m < mobileOnBoarding.length; m++) {
          let srcOnBoardKey = mobileOnBoarding[m];
          importarr.push(srcOnBoardKey)
        }
      }

      //For DPD Key      
      if (bldcjson?.deploymentArtifactKey) {
        importarr.push(bldcjson.deploymentArtifactKey)
      }

      //For Setupkey
      this.logger.log('Setupkey');
      if (bldcjson?.setupKey) {
        importarr.push(bldcjson.setupKey)
      }

      if (bldcjson?.tenantKey) {
        importarr.push(bldcjson.tenantKey)
      }

      return importarr;
    } catch (error) {
      throw (error);
      // throw error;
    }
  }

  async PgUoChangeKey(pgClient, UOKey, importarr, clientcode) {
    try {
      this.logger.log('UOChange Key started');
      const DbSchema = await this.tenantContextService.getSchema(); //process.env.POSTGRES_SCHEMANAME;

      UOKey = UOKey.endsWith(':') ? UOKey + 'UO' : UOKey + ':UO'

      let uojson = await pgClient.query(`SELECT data from "${DbSchema}".tam_amd_registry where full_key = '${UOKey}'`)
      if (uojson?.rows[0]?.data){
        uojson = uojson.rows[0].data

      if (uojson && Object.keys(uojson).length > 0) {
        //DO key Source level
        if (uojson?.source && uojson?.source?.length > 0) {
          for (let i = 0; i < uojson.source.length; i++) {
            importarr.push(uojson.source[i].dfdKey)
          }
        }

        let pfartifact = uojson?.mappedData?.artifact;

        //PO target key Artifact level
        if (
          pfartifact &&
          pfartifact.events &&
          Object.keys(pfartifact.events).length > 0
        ) {
          let artifactEveSummary = pfartifact.events.eventSummary;
          if (
            artifactEveSummary != null &&
            Object.keys(artifactEveSummary).length > 0
          ) {
            await this.PgchangeTargetKey(
              pgClient,
              artifactEveSummary.children,
              clientcode,
              importarr,
            );
          }
        }

        let artifactMapper = pfartifact?.mapper;
        if (artifactMapper?.length > 0) {
          for (let item of artifactMapper) {
            if (item.sourceKey && item.sourceKey.length > 0) {
              for (let s = 0; s < item.sourceKey.length; s++) {
                if (item.sourceKey[s].includes('|')) {
                  item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                }
                importarr.push(item.sourceKey[s])
              }
            }
            if (item.targetKey.includes('|')) {
              item.targetKey = item.targetKey.split('|')[0]
            }
            importarr.push(item.targetKey)
          }
        }

        //Artifact Level reportData
        let artifactReportData = pfartifact?.reportData;
        if (artifactReportData?.length > 0) {
          for (let item of artifactReportData) {
            if (item.artifact.includes('|')) {
              item.artifact = item.artifact.split('|')[0]
            }
            importarr.push(item.artifact)
          }
        }

        //PO Node level
        if (pfartifact.node && pfartifact.node.length > 0) {
          for (let j = 0; j < pfartifact.node.length; j++) {
            let pfnodeEvents = pfartifact.node[j].events;
            if (pfnodeEvents && Object.keys(pfnodeEvents).length > 0) {
              var nodeEveSummary = pfnodeEvents.eventSummary;
              if (
                nodeEveSummary != null &&
                Object.keys(nodeEveSummary).length > 0
              ) {
                await this.PgchangeTargetKey(
                  pgClient,
                  nodeEveSummary.children,
                  clientcode,
                  importarr
                );

              }
            }

            let pfnodeMapper = pfartifact?.node[j]?.mapper;
            if (pfnodeMapper?.length > 0) {
              for (let item of pfnodeMapper) {
                if (item.sourceKey && item.sourceKey.length > 0) {
                  for (let s = 0; s < item.sourceKey.length; s++) {
                    if (item.sourceKey[s].includes('|')) {
                      item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                    }
                    importarr.push(item.sourceKey[s])
                  }
                }
                if (item.targetKey.includes('|')) {
                  item.targetKey = item.targetKey.split('|')[0]
                }
                importarr.push(item.targetKey)
              }
            }

            //Node Level reportData
            let nodeReportData = pfartifact?.node[j]?.reportData;
            if (nodeReportData?.length > 0) {
              for (let item of nodeReportData) {
                if (item.artifact.includes('|')) {
                  item.artifact = item.artifact.split('|')[0]
                }
                importarr.push(item.artifact)
              }
            }

            //PO Object Elements level
            let pfObjectElements = pfartifact?.node[j]?.objElements;
            if (pfObjectElements && pfObjectElements.length > 0) {
              for (let k = 0; k < pfObjectElements.length; k++) {
                let pfobjEvents = pfObjectElements[k].events;
                if (
                  pfobjEvents != null &&
                  Object.keys(pfobjEvents).length > 0
                ) {
                  var ObjeventSummary = pfobjEvents.eventSummary;
                  if (
                    ObjeventSummary != null &&
                    Object.keys(ObjeventSummary).length > 0
                  ) {
                    await this.PgchangeTargetKey(
                      pgClient,
                      ObjeventSummary.children,
                      clientcode,
                      importarr,
                    );
                  }
                }

                let pfobjMapper = pfObjectElements[k].mapper;
                if (pfobjMapper && pfobjMapper.length > 0) {
                  for (let item of pfobjMapper) {
                    if (item.sourceKey && item.sourceKey.length > 0) {
                      for (let s = 0; s < item.sourceKey.length; s++) {
                        if (item.sourceKey[s].includes('|')) {
                          item.sourceKey[s] = item.sourceKey[s].split('|')[0]
                        }
                        importarr.push(item.sourceKey[s])
                      }
                    }
                    if (item.targetKey.includes('|')) {
                      item.targetKey = item.targetKey.split('|')[0]
                    }
                    importarr.push(item.targetKey)
                  }
                }

                //PO Object Elements reportData level
                let pfobjreportData = pfObjectElements[k].reportData;
                if (pfobjreportData && pfobjreportData.length > 0) {
                  for (let item of pfobjreportData) {
                    importarr.push(item?.artifact)
                  }
                }

              }
            }
          }
        }
        if (uojson.selectedTarget && Object.keys(uojson.selectedTarget).length > 0) {
          importarr.push(uojson.selectedTarget.path)
        }

        this.logger.log('UOChange Key completed');
        return importarr;
      }
      }
    } catch (error) {
      throw (error);
    }
  }

  async PgitemKeyChange(
    pgClient,
    items,
    importarr,
    client,
  ) {
    if (items && items.length > 0) {
      // let keysArr = []
      for (var i = 0; i < items.length; i++) {
        if (items[i].type == 'item') {
          if (items[i].keys && Object.keys(items[i].keys).length > 0) {
            if (!items[i]?.static || items[i]?.static != true) {
              let oldItemKey = items[i].keys.uf;
              if (oldItemKey.includes('|')) {
                oldItemKey = oldItemKey.split('|')[0]
              }
              importarr.push(oldItemKey)

              //Copy UO set              
              await this.PgUoChangeKey(
                pgClient,
                oldItemKey,
                importarr,
                client,
              );

            }
          }
        }
        if (items[i].type == 'group' && items[i].items.length > 0) {
          await this.PgitemKeyChange(
            pgClient,
            items[i].items,
            importarr,
            client,
          );
        }
      }
    }
    return importarr;
  }

  async PgchangeTargetKey(pgClient, data, client, importarr) {
    try {

      if (data && data.length > 0) {
        for (let a = 0; a < data.length; a++) {

          if (data[a]?.key) {
            let Key = data[a].key
            if (Key.includes('|')) {
              Key = Key.split('|')[0]
            }
            if (!importarr.includes(Key)) {
              importarr.push(Key);
              if (Key.includes(':FNK:UF-UFW:')) {
                await this.PgUoChangeKey(pgClient, Key, importarr, client);
              }
            }
          }
          if (data[a].targetKey) {
            let targetKey = data[a].targetKey;
            if (targetKey && targetKey.length > 0) {
              for (let t = 0; t < targetKey.length; t++) {
                if (targetKey[t].includes('|')) {
                  targetKey[t] = targetKey[t].split('|')[0]
                }
                if (!importarr.includes(targetKey[t])) {
                  importarr.push(targetKey[t])
                  if (targetKey[t].includes(':FNK:UF-UFW:')) {
                    await this.PgUoChangeKey(pgClient, targetKey[t], importarr, client);
                  }
                }
              }
            }
          }
          if (data[a].hlr) {
            let params = data[a].hlr.params
            if (params?.length > 0) {
              for (let p = 0; p < params.length; p++) {
                let items = params[p]?.items
                if (items?.length > 0) {
                  for (let p = 0; p < items.length; p++) {
                    let payloadKey = items[p]?._payload?.key
                    if (payloadKey) {
                      if (payloadKey.includes('|')) {
                        payloadKey = payloadKey.split('|')[0]
                      }
                      if (!importarr.includes(payloadKey)) {
                        importarr.push(payloadKey)
                        if (payloadKey.includes(':FNK:UF-UFW:')) {
                          await this.PgUoChangeKey(pgClient, payloadKey, importarr, client);
                        }
                      }
                    }
                    let selectionList = items[p]?.selectionList
                    if (selectionList?.length > 0) {
                      const requiredKeys = [
                        'CK:',
                        ':FNGK:',
                        ':FNK:',
                        ':CATK:',
                        ':AFGK:',
                        ':AFK:',
                        ':AFVK:',
                      ];
                      for (let s = 0; s < selectionList.length; s++) {
                        if (
                          requiredKeys.every((key) =>
                            selectionList[s].includes(key),
                          )
                        ) {
                          if (selectionList[s].includes('|')) {
                            selectionList[s] = selectionList[s].split('|')[0]
                          }
                          if (!importarr.includes(selectionList[s])) {
                            importarr.push(selectionList[s])
                            if (selectionList[s].includes(':FNK:UF-UFW:')) {
                              await this.PgUoChangeKey(pgClient, selectionList[s], importarr, client);
                            }
                          }
                        }
                      }
                    }
                  }
                }

              }
            }
          }
          if (data[a].children?.length > 0) {
            await this.PgchangeTargetKey(pgClient, data[a].children, client, importarr);
          }
        }
      }
      return importarr;
    } catch (error) {
      // await this.throwGlobalException(error);
      throw error;
    }
  }

  //_____________________Send Mail_________________________________________
  async sendEmailProcess(input,clientCode) {
    try {
      this.logger.log('sendEmailProcess')
      if(!input || !input.mailOptions || !input.dpdKey || !input.templateKey) throw 'Invalid Credentials'
      // let decodetoken = await this.jwtService.decode(token)
      // let clientCode = decodetoken?.client
      if(!clientCode) throw 'client not found'
      
      let mailOptions = input.mailOptions
      let dynamicData = input.data
      let dpdKey = input.dpdKey
      let templateKey = input.templateKey
      let dpdJson = JSON.parse(await this.redisService.getJsonData(dpdKey, clientCode)) || {}
      if(!dpdJson) throw 'DPD value not found'

      let extdata:any =  Object.values(dpdJson)[0];                          
      let dpdData:any = decrypt(extdata) 
      let communicationConfig = dpdData?.data?.communicationConfig
      let provider = communicationConfig?.email?.value?.provider?.value    
      let emailConfig = communicationConfig?.email?.value?.provider?.subSelection?.[provider]?.settings?.value      
      let templateJson = JSON.parse(await this.redisService.getJsonData(templateKey,clientCode))  
     
      let content_info = templateJson?.content_info
      let subject = templateJson?.contact_info?.subject

      if(!subject || !content_info) throw 'Subject/Content_info not found'
     
      if(!emailConfig?.fromName?.value || !emailConfig?.fromAddress?.value) throw 'fromName/fromAddress not found'
      
      if(dynamicData && Object.keys(dynamicData).length > 0) {        
        Object.keys(dynamicData).forEach(key => {
            const regex = new RegExp(`\\$\\$${key}`, 'g');
            const value = dynamicData[key]           
            content_info = content_info.replace(regex, value);
        });
      }

      mailOptions['from'] = {
        name: emailConfig.fromName.value,
        address: emailConfig.fromAddress.value
      }      
      mailOptions['subject'] = subject
      mailOptions['html'] = content_info
      
      this.transporter = this.getTransport(emailConfig);        
      let mailResponse = await this.transporter.sendMail(mailOptions); 
          
      if(mailResponse?.response && mailResponse?.messageId && mailResponse?.accepted?.length>0) 
        return {message:`Mail sent successfully to ${mailResponse.accepted}`}
      else 
        throw {message:'Failed to send mail'}

    } catch (error:any) {
      console.error('sendMail error:', error);
      throw new CustomException(
        error?.message || error?.response || error,
        error?.statusCode || error?.status || 500,
      );
    }
  }

  getTransport(emailConfig) {
    try {      
      if (!this.transporter) {
        this.transporter = this.createTransport(emailConfig);
      }
      return this.transporter;
    } catch (error) {
      throw error
    }
  }

  createTransport(emailConfig) {
    try {      
      if(!emailConfig?.smtpHost?.value || !emailConfig?.smtpPort?.value || !emailConfig?.smtpUser?.value || !emailConfig?.smtpPassword?.value) throw 'Invalid Email Config'
      return nodemailer.createTransport({
        host: emailConfig.smtpHost.value,
        port: emailConfig.smtpPort.value,
        secure: false,
        requireTLS: true, 
        auth: {
          user: emailConfig.smtpUser.value,
          pass: emailConfig.smtpPassword.value
        },
        tls: {
          rejectUnauthorized: false, // verify certificate
        },
      });
    } catch (error) {
      throw error
    }
  }

}

