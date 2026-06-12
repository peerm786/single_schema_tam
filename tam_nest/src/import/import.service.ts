import { Inject, Injectable, Logger } from '@nestjs/common';
import { RedisService } from 'src/redisService';
import * as https from 'https';
import axios, { AxiosInstance } from 'axios';
import { MongoClient, Db,GridFSBucket, ObjectId } from 'mongodb';
const FormData = require('form-data');
import { Readable } from 'stream';
// import { CommonService } from 'src/common.Service';
// import { MongoService } from 'src/mongoService';
const Redis = require('ioredis');
const pLimit = require('p-limit');
// import { ImportClientOptions } from 'src/dto';
import { JwtService } from '@nestjs/jwt';
import { connectToRedis } from 'src/logsDetails/mongoClient'
import * as pg from 'pg'
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';

import * as path from 'path'




// Vault configuration from environment
const VAULT_URL = process.env.VAULT_URL ;
const VAULT_TOKEN = process.env.VAULT_TOKEN ;
const VAULT_KEY = process.env.VAULT_KEY ;
const VAULT_CONTEXT = process.env.VAULT_CONTEXT || 'redis-backup-context';

export interface RedisKeyData {
  key: string;
  type: 'string' | 'hash' | 'list' | 'set' | 'zset' | 'ReJSON-RL' |'json';
  value: string | Record<string, string> | string[] | { score: number; member: string }[];
  ttl?: number; // in seconds, -1 means no expiry
}

export interface ImportResult {
  total: number;
  imported: number;
  failed: number;
}

@Injectable()
export class ImportClientService {
  private readonly logger = new Logger(ImportClientService.name);
  private readonly vaultClient: AxiosInstance;
  private readonly encryptedBackupDir: string;   
  private readonly BATCH_SIZE = 500;       // keys per batch
  private readonly CONCURRENCY = 10;

  constructor(@Inject(RedisService) private readonly redisService: RedisService, 
      private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  // private readonly CommonService: CommonService,
  private readonly jwtService: JwtService) {
    const httpsAgent = new https.Agent({
      rejectUnauthorized: false,
      keepAlive: true,
      timeout: 60000,
    });

    this.vaultClient = axios.create({
      baseURL: VAULT_URL,
      httpsAgent,
      timeout: 60000,
      headers: {
        'X-Vault-Token': VAULT_TOKEN,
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
  // private async encryptWithVaultTransit(plaintext: string): Promise <string> {
  //   if (!VAULT_URL || !VAULT_TOKEN || !VAULT_KEY) {
  //     throw new Error('VAULT_URL, VAULT_TOKEN, and VAULT_KEY must be configured');
  //   }

  //   const context = Buffer.from(VAULT_CONTEXT).toString('base64');
  //   const base64Plaintext = Buffer.from(plaintext, 'utf-8').toString('base64');

  //   this.logger.log(`Encrypting data with Vault Transit using key: ${VAULT_KEY}`);

  //   try {
  //     const response = await this.vaultClient.post(`/v1/transit/encrypt/${VAULT_KEY}`, {
  //       plaintext: base64Plaintext,
  //       context: context,
  //     });

  //     const ciphertext = response.data?.data?.ciphertext;
  //     if (!ciphertext) {
  //       throw new Error('No ciphertext returned from Vault');
  //     }

  //     this.logger.log('Data encrypted successfully with Vault Transit');
  //     return ciphertext;
  //   } catch (error:any) {
  //     const errorMessage = error.response?.data?.errors?.join(', ') || error.message;
  //     this.logger.error(`Vault Transit encrypt error: ${errorMessage}`);
  //     throw new Error(`Failed to encrypt with Vault Transit: ${errorMessage}`);
  //   }
  // }

  /**
   * Decrypt data using Vault Transit secrets engine
   */
  // private async decryptWithVaultTransit(ciphertext: string, encryptionConfig?: any): Promise<string> {
 
  //   const context = Buffer.from(VAULT_CONTEXT).toString('base64');  
 
  //   this.logger.log(`Decrypting data with Vault Transit using key: ${encryptionConfig.key}`);
 
  //   try {
      
  //       const response = await this.vaultClient.post(
  //       `${encryptionConfig.url}/v1/transit/decrypt/${encryptionConfig.key}`,
  //       {
  //         ciphertext: ciphertext,
  //         context: context,
  //       },
  //       {
  //         headers: {
  //           'X-Vault-Token': encryptionConfig.token,
  //           'Content-Type': 'application/json',
  //         },
  //       },
  //     )
 
  //     const base64Plaintext = response.data?.data?.plaintext;
  //     if (!base64Plaintext) {
  //       throw new Error('No plaintext returned from Vault');
  //     }
 
  //     const plainText = Buffer.from(base64Plaintext, 'base64').toString('utf-8');
 
  //     this.logger.log('Data decrypted successfully with Vault Transit');
  //     return plainText;
  //   } catch (error:any) {
    
  //     const errorMessage = error.response?.data?.errors?.join(', ') || error.message;
  //     this.logger.error(`Vault Transit decrypt error: ${errorMessage}`);
  //     throw new Error(`Failed to decrypt with Vault Transit: ${errorMessage}`);
  //   }
  // }

  /**
   * Read backup from local file
   */
  // private async readEncryptedBackup(fileName: string): Promise<{ ciphertext: string; metadata: Record<string, any> }> {
  //   const filePath = path.join(this.encryptedBackupDir, fileName);

  //   try {
  //     const content = await fs.readFile(filePath, 'utf-8');
  //     const parsed = JSON.parse(content);

  //     if (!parsed.ciphertext) {
  //       throw new Error('Invalid backup file: missing ciphertext');
  //     }

  //     return {
  //       ciphertext: parsed.ciphertext,
  //       metadata: parsed.metadata || {},
  //     };
  //   } catch (error) {
  //     if (error.code === 'ENOENT') {
  //       throw new Error(`Backup file not found: ${fileName}`);
  //     }
  //     throw error;
  //   }
  // }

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

   
    return data;
  }


  
  private replaceAllValuesInData(data: any,replacements: { oldValue: string; newValue: string }[]): any {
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

 
  private async saveToMongoDB(db: Db, key: string, decoded: any,info){
    try {
      let value = decoded?.data
      let customId:any = { _id:key}
      customId = Object.assign(customId) 
      let customVal = { $set: {value } }
      const collection = db.collection(`${info}_AMDKEYS`);         
      await collection.findOneAndUpdate(customId,customVal,{ upsert: true, returnDocument: 'after' })

    } catch (error:any) {     
      this.logger.error(`Failed to save to MongoDB for key ${key}: ${error.message}`);
      throw error?.message || error;
    }
  }

  /**
   * Save decoded data to SeaweedFS (DFS)
   * Uploads the key data as a JSON file to SeaweedFS
   */
  private async saveToDFS(dfsConfig:any,key: string,decoded: any,TARGET): Promise<void> {
    try {
      
      const bucketName = `${TARGET}_AMDKEYS`;
      const fileUrl = `${dfsConfig.SEAWEED_URL}/${bucketName}/${key}.json`
      decoded = decoded?.data
      // Upload plain JSON data (same as Redis/MongoDB storage)
      const plaintext = JSON.stringify(decoded, null, 2);
      const buffer = Buffer.from(plaintext, 'utf-8');
      const form = new FormData();
      form.append('file', Readable.from(buffer), {
        filename: key+'.json',
        contentType: 'application/octet-stream',
      });

      const response = await axios.post(fileUrl, form, {
        headers: { ...form.getHeaders() },
        auth: {
          username: dfsConfig.SEAWEED_USERNAME,
          password: dfsConfig.SEAWEED_PASSWORD,
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 300000 
        
      });

      // this.logger.debug(`Saved to DFS at /${bucketName}/${folderPath}/${filename}: ${key} (status: ${response.status})`);
    } catch (error:any) {
     
      this.logger.error(`Failed to save to DFS for key ${key}: ${error.message}`);
    }
  }
  /**
   * Import keys from backup file to Redis with CK, CATK, AFGK replacement
   */
  



  async getFile(id: string, context: string) {
   const client = new MongoClient(context);
      let decrypted:Buffer
      const chunks: Buffer[] = [];
       const db = client.db();
      const bucket= new GridFSBucket(db)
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
  async splitcommonkey(key, spliter) {
    const parts = key.split(':');
    const index = parts.findIndex((part) => part === spliter);

    if (index !== -1) {
      return parts[index + 1];
    }
  }

 

  async insertOrgDataToPG(keys: string,redis:any): Promise<void> {
   
    
    await connectToRedis(); 
   
    const refKey = keys
    const CATK = await this.splitcommonkey(refKey, 'CATK');
    const AFGK = await this.splitcommonkey(refKey, 'AFGK');
    const AFK  = await this.splitcommonkey(refKey, 'AFK');
  
    const { Client } = pg;
    const client = new Client({ connectionString: process.env.DATABASE_URL });

    try {
      await client.connect();
  
      const orgMasterRaw = refKey ? await redis.call('JSON.GET', refKey) : null;
      const orgMasterData: any[] = orgMasterRaw ? JSON.parse(orgMasterRaw) : [];
      this.logger.log(`Dynamic Key fetched from Redis key: ${refKey}`);

      for (const item of orgMasterData) {

        if(refKey.endsWith(':orgMaster')){
          
          
          await client.query(`
            INSERT INTO tt001_torus202601.tam_opr_org_master
            (opr_om_id, org_grp_code, org_grp_name, org_grp_id, org, tenant_code, ag_code, app_code,
             trs_created_date, trs_created_by, trs_modified_date, trs_modified_by, trs_status,
             trs_next_status, trs_process_id, trs_access_profile, trs_org_grp_code, trs_org_code,
             trs_role_grp_code, trs_role_code, trs_ps_grp_code, trs_ps_code, trs_sub_org_grp_code, trs_sub_org_code)
            VALUES(DEFAULT, $1, $2, $3, $4, $5, $6, $7,
              CURRENT_TIMESTAMP, '', CURRENT_TIMESTAMP, '', '', '', '', '', '', '', '', '', '', '', '', '')
          `, [
            item.orgGrpCode                     ?? '',
            item.orgGrpName                     ?? '',
            item.orgGrpId                       ?? '',
            item.org ? JSON.stringify(item.org) : '',
            CATK ?? '', AFGK ?? '', AFK ?? '',
          ]);
          this.logger.log(`orgMaster inserted into tt001_torus202601.tam_opr_org_master`);
        }
      
        if(refKey.endsWith(':orgMatrix')){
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
            item.orgGrpCode                     ?? '',
            item.orgGrpName                     ?? '',
            item.orgGrpId                       ?? '',
            item.srcId                          ?? '',
            item.org ? JSON.stringify(item.org) : '',
            CATK ?? '', AFGK ?? '', AFK ?? '',
            item.oprOmId                        ?? null,
          ]);
          this.logger.log(`orgMatrix inserted into tt001_torus202601.tam_opr_org_matrix`);
        }
      
        if(refKey.endsWith(':securityTemplate')){
         
          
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
            item?.orgGrp || [],
            item['no.ofusers'] ,      
            item?.roleUniqueId,
            CATK ,
            AFGK , 
            AFK ,
            item?.oprMxId || null,
          ]);
          this.logger.log(`securityTemplate inserted into tt001_torus202601.tam_opr_access_profile`);
        }
            
      }  
     
      
    } finally {
      try { await client.end(); } catch {}
    }
  }

 


async importToRedisWithReplacement(files: Record<string, Buffer>, confirm: boolean, token?: string): Promise<any> {
  try {
    const pgscriptBuffer = files?.pgscript;
    if (!pgscriptBuffer) throw new Error('pgscript file is required');

    if (!confirm) {
      const stmtCount = pgscriptBuffer.toString('utf-8')
        .split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--')).length;
      this.logger.log(`[importToRedisWithReplacement] preview: ${stmtCount} statements found (not executed)`);
      return { status: 'preview', totalStatements: stmtCount, message: 'Pass confirm=true to execute' };
    }
    let username 
    if (token) {
  try {
    const rawToken = token.startsWith('Bearer ')
      ? token.split(' ')[1]
      : token;
    const decoded: any = this.jwtService.decode(rawToken);
    username = decoded?.loginId;
  } catch (err) {
    console.log(err);
  }
}
    // Store TPC keys in Redis first, before CDC queuing
    await this.storeTpcKeysInRedis(pgscriptBuffer);

    const pendingIds = await this.executePgScript(pgscriptBuffer, username);
    this.logger.log(`[importToRedisWithReplacement] pgscript queued ${pendingIds.length} CDC pending records`);

    return { status: 'pending_approval', pendingIds, message: 'Changes queued for approval.approve to approve or reject.' };

  } catch (error) {
    this.logger.error('Error in importToRedisWithReplacement', error);
    throw error;
  }
}

async executePgScript(pgscriptBuffer: Buffer, username?: string): Promise<number[]> {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set in environment');
  const dbUrl    = new URL(process.env.DATABASE_URL);
  const schemaName = this.tenantContextService.getSchema();

  const { Client } = pg;
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  
  const splitSqlStatements = (sql: string): string[] => {
    const stmts: string[] = [];
    let cur = '';
    let inQuote = false;
    for (let i = 0; i < sql.length; i++) {
      const ch = sql[i];
      if (inQuote) {
        cur += ch;
        if (ch === "'") {
          if (sql[i + 1] === "'") { cur += "'"; i++; } // '' escaped quote
          else inQuote = false;
        }
      } else if (ch === "'") {
        inQuote = true;
        cur += ch;
      } else if (ch === ';') {
        stmts.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) stmts.push(cur);
    return stmts;
  };

  
  const splitSqlValues = (valuesStr: string): string[] => {
    const parts: string[] = [];
    let depth = 0;
    let inQuote = false;
    let cur = '';
    for (let i = 0; i < valuesStr.length; i++) {
      const ch = valuesStr[i];
      if (inQuote) {
        cur += ch;
        if (ch === "'") {
          if (valuesStr[i + 1] === "'") { cur += "'"; i++; } // '' escaped quote
          else inQuote = false;
        }
      } else if (ch === "'") {
        inQuote = true; cur += ch;
      } else if (ch === '(' || ch === '[' || ch === '{') {
        depth++; cur += ch;
      } else if (ch === ')' || ch === ']' || ch === '}') {
        depth--; cur += ch;
      } else if (ch === ',' && depth === 0) {
        parts.push(cur.trim()); cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  };

 
  const parseInsert = (stmt: string): { tableRef: string; columns: string[]; values: string[] } | null => {
    const stripped = stmt.replace(/\s+ON\s+CONFLICT\b[\s\S]*$/i, '');
    const flat = stripped.replace(/\s+/g, ' ').trim();
    const m = flat.match(/^INSERT INTO\s+(\S+)\s*\(([^)]+)\)\s*VALUES\s*\((.+)\)$/is);
    if (!m) return null;
    return {
      tableRef: m[1],
      columns:  m[2].split(',').map(c => c.trim()),
      values:   splitSqlValues(m[3]),
    };
  };


  const colCache = new Map<string, Set<string>>();
  const getTargetCols = async (tableRef: string): Promise<Set<string>> => {
    const tbl = tableRef.includes('.') ? tableRef.split('.').pop()! : tableRef;
    if (colCache.has(tbl)) return colCache.get(tbl)!;
    const res = await client.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_schema = $1
         AND table_name   = $2`,
      [schemaName, tbl],
    );
    const set = new Set<string>(res.rows.map((r: any) => r.column_name as string));
    colCache.set(tbl, set);
    return set;
  };

  const reconcileInsert = async (stmt: string): Promise<{ sql: string; dropped: string[]; tableRef: string; columns: string[]; values: string[] } | null> => {
    const parsed = parseInsert(stmt);
    if (!parsed) return null;
    const targetCols = await getTargetCols(parsed.tableRef);
    const kept    = parsed.columns.map((col, i) => ({ col, val: parsed.values[i] })).filter(({ col }) => targetCols.has(col));
    const dropped = parsed.columns.filter(col => !targetCols.has(col));
    if (kept.length === 0) return null;

   
    const sanitizeVal = (val: string): string => {
      const trimmed = val.trim();
      
      if (/^\[object\s/i.test(trimmed) || /^'\[object\s/i.test(trimmed)) return 'NULL';
      return val;
    };

    const keptCols = kept.map(k => k.col);
    const keptVals = kept.map(k => sanitizeVal(k.val));
    return {
      sql: (
        `INSERT INTO ${parsed.tableRef}\n` +
        `  (${keptCols.join(', ')})\n` +
        `VALUES\n` +
        `  (${keptVals.join(', ')})`
      ),
      dropped,
      tableRef: parsed.tableRef,
      columns: keptCols,
      values: keptVals,
    };
  };


  const upsertIdentityMap: Record<string, string[]> = {
    app_deploy_detail:       ['build_key'],
    tam_app_deploy_dtl:      ['build_key'],
    opr_org_master:          ['tenant_code', 'ag_code', 'app_code', 'org_grp_code'],
    opr_org_matrix:          ['tenant_code', 'ag_code', 'app_code', 'org_grp_code'],
    opr_access_profile:      ['tenant_code', 'ag_code', 'app_code', 'access_profile'],
    tam_opr_org_master:      ['tenant_code', 'ag_code', 'app_code', 'org_grp_code'],
    tam_opr_org_matrix:      ['tenant_code', 'ag_code', 'app_code', 'org_grp_code'],
    tam_opr_access_profile:  ['tenant_code', 'ag_code', 'app_code', 'access_profile'],
    tam_amd_registry:        ['full_key'],
    tam_rule_setup:          ['rule_key'],
    tam_system_setup:        ['setup_code'],
    tam_interface:           ['code'],
    tam_handler:             ['code'],
    tam_process:             ['code'],
    tam_flow:                ['code'],
    tam_step:                ['flow_code', 'code'],
    tam_sch_job_template:    ['name'],
    tam_sch_scheduled_job:   ['name'],
    tam_sch_job_thread_log:  ['bullmq_job_id'],
    tam_message_schema:            ['short_name'],
    tam_msg_sch_field:             ['msg_schema_id', 'name'],
    tam_message_template_main:    ['direction', 'process_type', 'message_code'],
    tam_msg_sch_data_type:         ['name'],
    tam_product_data_schema:        ['schema_code'],
    tam_msg_sch_field_constraint:   ['msg_sch_field_id', 'type'],
  };

 
  const tablePkMap: Record<string, string> = {
    tam_amd_registry:        'id',
    tam_rule_setup:          'rule_id',
    tam_system_setup:        'ss_id',
    tam_interface:           'i_id',
    tam_handler:             'h_id',
    tam_process:             'p_id',
    tam_flow:                'f_id',
    tam_step:                's_id',
    tam_sch_job_template:    'schjt_id',
    tam_sch_scheduled_job:   'schsj_id',
    tam_sch_job_thread_log:  'schjtl_id',
    opr_org_master:          'opr_om_id',
    opr_org_matrix:          'opr_mx_id',
    opr_access_profile:      'opr_ap_id',
    tam_opr_org_master:      'opr_om_id',
    tam_opr_org_matrix:      'opr_mx_id',
    tam_opr_access_profile:  'opr_ap_id',
    app_deploy_detail:       'deploy_id',
    tam_app_deploy_dtl:      'deploy_id',
    tam_message_schema:               'tamms_id',
    tam_msg_sch_field:                'tammsf_id',
    tam_message_template_main:        'mtm_id',
    tam_msg_sch_data_type:            'tammsdt_id',
    tam_product_data_schema:          'tampds_id',
    tam_msg_sch_field_constraint:     'tammsc_id',
  };


  const parseSqlValue = (val: string): any => {
    const v = val.trim();
    if (!v || v.toUpperCase() === 'NULL') return null;
    if (v.toUpperCase() === 'CURRENT_TIMESTAMP' || v.toUpperCase() === '') return null;
    if (v.toUpperCase() === 'TRUE') return true;
    if (v.toUpperCase() === 'FALSE') return false;
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    const strMatch = v.match(/^'([\s\S]*)'(?:::\w+(\[\])?)*$/);
    if (strMatch) {
      try { return JSON.parse(strMatch[1]); } catch {}
      return strMatch[1].replace(/''/g, "'");
    }
    return v;
  };

 
  const buildChangesObj = (cols: string[], vals: string[]): Record<string, any> => {
    const obj: Record<string, any> = {};
    cols.forEach((col, i) => { obj[col] = parseSqlValue(vals[i]); });
    return obj;
  };
// const buildChangesObj = (cols: string[], vals: string[]): Record<string, any> => {
//   const obj: Record<string, any> = {};

//   cols.forEach((col, i) => {

//     if (col === 'trs_created_date') {
//       return;
//     }

//     obj[col] = parseSqlValue(vals[i]);
//   });

//   return obj;
// };
  

  
  const cdcSchema = schemaName;
  const callRequestChange = async (
    tbl: string,
    operationType: 'INSERT' | 'UPDATE',
    recordId: string | null,
    pkCol: string,
    changesObj: Record<string, any>,
    username?: string,
  ): Promise<number | null> => {

//     Object.keys(changesObj).forEach((key) => {
//   if (changesObj[key] === 'CURRENT_TIMESTAMP') {
//   changesObj[key] = new Date().toISOString().replace('Z', '');
//   }

//   if (changesObj[key] === undefined) {
//     changesObj[key] = null;
//   }
// });
    // console.log('Calling CDC function with:', { tbl, operationType, recordId, pkCol, changesObj, username });
    const result = await client.query(
      `SELECT ${cdcSchema}.request_change(
         p_table_name       := $1,
         p_operation_type   := $2,
         p_record_id        := $3,
         p_record_id_column := $4,
         p_changes          := $5::JSONB,
         p_maker_id         := $6,
         p_maker_remarks    := $7,
         p_schema           := $8
       ) AS request_change`,
      [tbl, operationType, recordId, pkCol, JSON.stringify(changesObj), username, 'import', cdcSchema],
    );
    return result.rows?.[0]?.request_change ?? null;
  };

  const executeUpsert = async (
    tableRef: string,
    columns: string[],
    values: string[],
  ): Promise<{ action: 'insert_pending' | 'update_pending' | 'cdc_failed'; pendingId: number | null }> => {
    const tbl = tableRef.includes('.') ? tableRef.split('.').pop()! : tableRef;
    const identityCols = upsertIdentityMap[tbl];
    const pkCol = tablePkMap[tbl] ?? 'id';

    const buildWhere = (): string | null => {
      if (!identityCols) return null;
      const parts: string[] = [];
      for (const col of identityCols) {
        const idx = columns.indexOf(col);
        if (idx === -1) return null;
        const val = values[idx].trim();
        parts.push(val.toUpperCase() === 'NULL' ? `${col} IS NULL` : `${col} = ${val}`);
      }
      return parts.join(' AND ');
    };

    const where = buildWhere();

    const tryCdc = async (operationType: 'INSERT' | 'UPDATE', recordId: string | null): Promise<number | null> => {
      await client.query('SAVEPOINT cdc_sp');
      try {
        const changesObj = buildChangesObj(columns, values);
        const pendingId = await callRequestChange(tbl, operationType, recordId ?? '0', pkCol, changesObj, username);
        if (pendingId == null) {
          this.logger.warn(`[CDC] request_change returned NULL for ${operationType} on ${tbl}${recordId ? '.' + recordId : ''} — no changes detected`);
        } else {
          // Strip trs_modified_date / trs_created_date from the log's modified_data so approve_change
          // (which adds trs_modified_date = NOW() automatically) does not produce a duplicate column error.
          // The change data lives in tam_cdc_approval_process_log.modified_data, NOT in tam_cdc_approval_process.payload.
          await client.query(
            `UPDATE ${cdcSchema}.tam_cdc_approval_process_log
             SET modified_data  = modified_data - 'trs_modified_date' - 'trs_created_date',
                 changed_fields = array_remove(array_remove(changed_fields, 'trs_modified_date'), 'trs_created_date')
             WHERE approval_id = $1`,
            [pendingId],
          );
        }
        await client.query('RELEASE SAVEPOINT cdc_sp');
        return pendingId;
      } catch (cdcErr: any) {
        await client.query('ROLLBACK TO SAVEPOINT cdc_sp');
        this.logger.warn(`[CDC] Failed ${operationType} for ${tbl}${recordId ? '.' + recordId : ''}: ${cdcErr?.message}`);
        return null;
      }
    };

    // --- TPC key special path for tam_amd_registry ---
    // For full_key values ending in ':tpc', match by AFGK (agcode) + AFK (appcode)
    // instead of exact full_key, so a different CK still resolves to the right record.
    // Matched existing record → UPDATE; no match → INSERT (other existing TPC rows untouched).
    if (tbl === 'tam_amd_registry') {
      const fkIdx      = columns.indexOf('full_key');
      const rawFullKey = fkIdx !== -1 ? parseSqlValue(values[fkIdx]) : null;
      if (typeof rawFullKey === 'string' && rawFullKey.endsWith(':tpc')) {
        const parts   = rawFullKey.split(':');
        const afgkIdx = parts.indexOf('AFGK');
        const afkIdx  = parts.indexOf('AFK');
        const agcode  = afgkIdx !== -1 ? parts[afgkIdx + 1] : null;
        const appcode = afkIdx  !== -1 ? parts[afkIdx  + 1] : null;

        if (agcode && appcode) {
          const tpcExisting = await client.query(
            `SELECT ${pkCol}, full_key FROM ${tableRef}
             WHERE full_key LIKE $1 AND full_key LIKE $2 LIMIT 1`,
            [`%:AFGK:${agcode}:AFK:${appcode}:%`, `%:tpc`],
          );

          if (tpcExisting.rows.length > 0) {
            const recordId     = String(tpcExisting.rows[0][pkCol]);
            const existFullKey = tpcExisting.rows[0]['full_key'];
            console.log(`[TPC] EXISTS — updating record id: ${recordId}, existing full_key: "${existFullKey}", imported full_key: "${rawFullKey}"`);
            const pendingId = await tryCdc('UPDATE', recordId);
            if (pendingId == null) return { action: 'cdc_failed', pendingId: null };
            return { action: 'update_pending', pendingId };
          } else {
            console.log(`[TPC] NEW — inserting full_key: "${rawFullKey}"`);
            const pendingId = await tryCdc('INSERT', null);
            if (pendingId == null) return { action: 'cdc_failed', pendingId: null };
            return { action: 'insert_pending', pendingId };
          }
        }
      }
    }
    // --------------------------------------------------

    if (!where) {
      const pendingId = await tryCdc('INSERT', null);
      if (pendingId == null) return { action: 'cdc_failed', pendingId: null };
      return { action: 'insert_pending', pendingId };
    }

    const existing = await client.query(`SELECT ${pkCol} FROM ${tableRef} WHERE ${where} LIMIT 1`);

    if (existing.rows.length > 0) {
      const recordId = String(existing.rows[0][pkCol] ?? '');
      const pendingId = await tryCdc('UPDATE', recordId);
      if (pendingId == null) return { action: 'cdc_failed', pendingId: null };
      return { action: 'update_pending', pendingId };
    }

    const pendingId = await tryCdc('INSERT', null);
    if (pendingId == null) return { action: 'cdc_failed', pendingId: null };
    return { action: 'insert_pending', pendingId };
  };

 

  try {
    await client.connect();
     this.logger.log(`Connected to Postgres for pgscript execution (target schema: ${schemaName})`);

    const sqlStr = pgscriptBuffer.toString('utf-8');

    
    if (sqlStr.trimStart().startsWith('{') || sqlStr.trimStart().startsWith('[')) {
      this.logger.warn('pgscript file appears to be JSON, not SQL — skipping Postgres execution');
      return [];
    }

    
    const normalizedSql = sqlStr.replace(
      /\b\w+\.(tam_\w+|opr_\w+|sch_\w+)\b/g,
      `${schemaName}.$1`,
    );

    console.log('Normalized SQL:', normalizedSql);
    const statements = splitSqlStatements(normalizedSql)
      .map(s => s.split('\n').filter(line => !line.trim().startsWith('--')).join('\n').trim())
      .filter(s => s.length > 0);

    if (statements.length === 0) {
      this.logger.warn('pgscript contained no executable statements — skipping');
      return [];
    }

    this.logger.log(`Executing ${statements.length} SQL statements in a transaction`);
    let executed = 0;
    let skipped  = 0;
    const pendingIds: number[] = [];

    await client.query('BEGIN');
    try {
      for (let i = 0; i < statements.length; i++) {

        const reconciled = await reconcileInsert(statements[i]);

        if (!reconciled) {
          const firstWord = statements[i].trim().split(/\s+/)[0].toUpperCase();
          if (firstWord === 'INSERT' || firstWord === 'UPDATE' || firstWord === 'DELETE') {
            const tblHint = statements[i].match(/(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(\S+)/i)?.[1] ?? 'unknown';
            // this.logger.warn(`[executePgScript] Statement ${i + 1}: DML for ${tblHint} could not be routed through CDC — skipping (table not found in schema or empty column match)`);
            skipped++;
          } else {
            await client.query(statements[i]);
            executed++;
          }
          continue;
        }

        if (reconciled.dropped.length > 0) {
          this.logger.log(
            `[executePgScript] Statement ${i + 1}: target schema has ${reconciled.dropped.length} fewer column(s) than source — applying source data to matching columns only`,
          );
        }

        const { action, pendingId } = await executeUpsert(reconciled.tableRef, reconciled.columns, reconciled.values);
        if (pendingId != null) pendingIds.push(pendingId);
        this.logger.log(`[executePgScript] Statement ${i + 1} [${reconciled.tableRef}]: ${action}${pendingId != null ? ` (pendingId: ${pendingId})` : ''}`);
        executed++;
      }
      await client.query('COMMIT');
      this.logger.log(`pgscript committed — executed: ${executed}, skipped: ${skipped}, pending approvals: ${pendingIds.length}`);
    } catch (err) {
      await client.query('ROLLBACK');
      this.logger.error('pgscript rolled back due to error', err);
      throw err;
    }

    return pendingIds;

  } finally {
    await client.end();
  }
}

async importWithAllReplacement(files: Record<string, Buffer>, confirm: boolean, token?: string): Promise<any> {
  const pgscriptBuffer = files?.pgscript;
  if (!pgscriptBuffer) throw new Error('pgscript file is required');

  const sqlStr = pgscriptBuffer.toString('utf-8');

  if (!sqlStr.trim()) throw new Error('pgscript file is empty');

  if (!confirm) {
    const stmtCount = sqlStr.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--')).length;
    this.logger.log(`[importWithAllReplacement] preview: ${stmtCount} statements found (not executed)`);
    return { status: 'preview', totalStatements: stmtCount, message: 'Pass confirm=true to execute' };
  }

  let username: string;
  try {
    if (!token) throw new Error('Token not found');
    const decoded = this.jwtService.decode(token);
    username = decoded?.loginId ?? 'unknown';
  } catch (error:any) {
    this.logger.error(`Token decode failed: ${error.message}`);
    throw error;
  }

  this.logger.log('[importWithAllReplacement] executing pgscript into PostgreSQL');
  const pendingIds = await this.executePgScript(pgscriptBuffer, username);
  this.logger.log(`[importWithAllReplacement] queued ${pendingIds.length} CDC pending records`);

  return { status: 'pending_approval', pendingIds, message: 'Changes queued for approval. Use /import_client/approve to approve or reject.' };
}
async applyApprovedChange(
  client: any,
  approvalId: number,
  checkerId?: string,
) {
  const approval = await client.query(
    `
    SELECT *
    FROM tam_cdc_approval_process
    WHERE approval_id = $1
    `,
    [approvalId],
  );

  if (!approval.rows.length) {
    throw new Error('Approval record not found');
  }

  const row = approval.rows[0];

  const tableName = row.parent_table;
  const payload = row.payload;
  const operationType = row.operation_type;

  const entries = Object.entries(payload);
  const columns = entries.map(([col]) => col);
  const values: any[] = entries.map(([, val]) => val);

  if (operationType === 'INSERT') {

    const placeholders = values.map((_, i) => `$${i + 1}`);

    await client.query(
      `
      INSERT INTO ${tableName}
      (${columns.join(',')})
      VALUES (${placeholders.join(',')})
      `,
      values,
    );

  } else if (operationType === 'UPDATE') {

    const setClause = columns
      .map((col, i) => `${col} = $${i + 1}`)
      .join(',');

    await client.query(
      `
      UPDATE ${tableName}
      SET ${setClause}
      WHERE ${row.parent_id_column} = $${values.length + 1}
      `,
      [...values, row.parent_record_id],
    );
  }

  await client.query(
    `
    UPDATE tam_cdc_approval_process
    SET
      status = 'APPROVED',
      checker_id = $2,
      checker_ts = now(),
      trs_process_status = 'COMPLETED',
      trs_event_process_status = 'APPROVED'
      WHERE approval_id = $1
    `,
    [approvalId, checkerId || 'CHECKER'],
  );
}

  async approveImport(
    pendingIds: number[],
    approvalStatus: 'APPROVED' | 'REJECTED',
    token: string,
    checkerRemarks?: string,
  ): Promise<any> {
    if (!pendingIds?.length) throw new Error('No pending IDs provided');

    let username: string | undefined;
    try {
      const decoded = this.jwtService.decode(token);
      username = decoded?.loginId;
    } catch {}

    const { Client } = pg;
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    // const cdcSchema = new URL(process.env.DATABASE_URL!).searchParams.get('schema') ?? 'public';
      const cdcSchema = this.tenantContextService.getSchema();
     console.log('CDC target schema:', cdcSchema);
    const fourEyeCheck = (process.env.FOUREYE_CHECK ?? 'false').toLowerCase() === 'true';

    const results: { id: number; status: string; error?: string }[] = [];

    try {
      await client.connect();
      for (const id of pendingIds) {
        try {
          if (approvalStatus === 'APPROVED') {
            await this.applyApprovedChange(client, id, username);
          } else {
            await client.query(
              `
              UPDATE tam_cdc_approval_process
              SET
                status = 'REJECTED',
                checker_id = $2,
                checker_ts = now(),
                checker_remarks = $3,
                trs_process_status = 'REJECTED',
                trs_event_process_status = 'REJECTED'
                 WHERE approval_id = $1
              `,
              [id, username, checkerRemarks ?? null],
            );
            await client.query(
              `SELECT ${cdcSchema}.reject_change($1, $2, $3, $4)`,
              [id, username, checkerRemarks ?? null, fourEyeCheck],
            );
          }
          
          results.push({ id, status: approvalStatus });
        } catch (err: any) {
          this.logger.error(`Failed to ${approvalStatus} change ${id}: ${err.message}`);
          results.push({ id, status: 'ERROR', error: err.message });
        }
      }
    } finally {
      await client.end();
    }

    const approved = results.filter(r => r.status === 'APPROVED').length;
    const rejected = results.filter(r => r.status === 'REJECTED').length;
    const failed   = results.filter(r => r.status === 'ERROR').length;

    this.logger.log(`[approveImport] approved: ${approved}, rejected: ${rejected}, failed: ${failed}`);
    return { status: 'done', approvalStatus, approved, rejected, failed, results };
  }

  private splitValues(valuesStr: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let inQuote = false;
    let cur = '';
    for (let i = 0; i < valuesStr.length; i++) {
      const ch = valuesStr[i];
      if (inQuote) {
        cur += ch;
        if (ch === "'") {
          if (valuesStr[i + 1] === "'") { cur += "'"; i++; }
          else inQuote = false;
        }
      } else if (ch === "'") {
        inQuote = true; cur += ch;
      } else if (ch === '(' || ch === '[' || ch === '{') {
        depth++; cur += ch;
      } else if (ch === ')' || ch === ']' || ch === '}') {
        depth--; cur += ch;
      } else if (ch === ',' && depth === 0) {
        parts.push(cur.trim()); cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  }

  private parseSqlVal(val: string): any {
    const v = val.trim();
    if (!v || v.toUpperCase() === 'NULL') return null;
    if (v.toUpperCase() === 'TRUE') return true;
    if (v.toUpperCase() === 'FALSE') return false;
    if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
    const strMatch = v.match(/^'([\s\S]*)'(?:::\w+(\[\])?)*$/);
    if (strMatch) {
      try { return JSON.parse(strMatch[1]); } catch {}
      return strMatch[1].replace(/''/g, "'");
    }
    return v;
  }

  private async storeTpcKeysInRedis(pgscriptBuffer: Buffer): Promise<void> {
    const sqlStr = pgscriptBuffer.toString('utf-8');
    const schemaName = this.tenantContextService.getSchema();

    const normalizedSql = sqlStr.replace(
      /\b\w+\.(tam_\w+|opr_\w+|sch_\w+)\b/g,
      `${schemaName}.$1`,
    );

    const insertRegex = /INSERT\s+INTO\s+\S*tam_amd_registry\s*\(([^)]+)\)\s*VALUES\s*\(([^;]+)\)/gis;
    let match: RegExpExecArray | null;

    while ((match = insertRegex.exec(normalizedSql)) !== null) {
      try {
        const colsRaw = match[1].split(',').map((c) => c.trim());
        const valsRaw = this.splitValues(match[2]);

        const fkIdx = colsRaw.indexOf('full_key');
        if (fkIdx === -1) continue;

        const fullKey = this.parseSqlVal(valsRaw[fkIdx]);
        if (typeof fullKey !== 'string' || !fullKey.endsWith(':tpc')) continue;

        const valColIdx =
          colsRaw.indexOf('value') !== -1 ? colsRaw.indexOf('value') :
          colsRaw.indexOf('data')  !== -1 ? colsRaw.indexOf('data')  : -1;
        const tpcValue = valColIdx !== -1 ? this.parseSqlVal(valsRaw[valColIdx]) : null;

        const parts   = fullKey.split(':');
        const afgkIdx = parts.indexOf('AFGK');
        const afkIdx  = parts.indexOf('AFK');
        const agcode  = afgkIdx !== -1 ? parts[afgkIdx + 1] : null;
        const appcode = afkIdx  !== -1 ? parts[afkIdx  + 1] : null;

        let targetKey = fullKey;
        if (agcode && appcode) {
          const searchParts = [...parts];
          const ckIdx = searchParts.indexOf('CK');
          if (ckIdx !== -1) searchParts[ckIdx + 1] = '*';
          const pattern = searchParts.join(':');

          const existingKeys: string[] = await this.redisService.call('KEYS', pattern);
          for (const existKey of existingKeys) {
            const ep     = existKey.split(':');
            const eAfgk  = ep.indexOf('AFGK') !== -1 ? ep[ep.indexOf('AFGK') + 1] : null;
            const eAfk   = ep.indexOf('AFK')  !== -1 ? ep[ep.indexOf('AFK')  + 1] : null;
            if (eAfgk === agcode && eAfk === appcode) {
              targetKey = existKey;
              break;
            }
          }
        }

        if (tpcValue !== null) {
          await this.redisService.call('JSON.SET', targetKey, '$', JSON.stringify(tpcValue));
          this.logger.log(`[TPC] Stored in Redis first: "${targetKey}"`);
        } else {
          this.logger.log(`[TPC] TPC key found in pgscript but no value column present: "${fullKey}"`);
        }
      } catch (err: any) {
        this.logger.warn(`[TPC] Failed to store TPC key in Redis: ${err?.message}`);
      }
    }
  }

  async importKeys(exportedData: RedisKeyData[], targetRedis: any, targetDfs: any, targetMongo: any, logType: string): Promise<ImportResult> {
    const limit = pLimit(this.CONCURRENCY);
    const total = exportedData?.length;
    let imported = 0;
    let failed = 0;

    this.logger.log(`Starting import of ${total} keys in redis ...`);

    const batches = this.chunkArray(exportedData, this.BATCH_SIZE);

    const batchTasks = batches.map((batch, index) =>
      limit(async () => {
        try {
          const result = await this.processBatch(batch, targetRedis);
          imported += result.imported;
          failed += result.failed;
          this.logger.log(`Batch ${index + 1}/${batches.length} done — imported: ${result.imported}, failed: ${result.failed}`);

          if (logType === 'dfs')
            await this.processDfsBatch(batch, targetDfs);
          else if (logType === 'mongodb')
            await this.processMongoBatch(batch, targetMongo);

        } catch (err: any) {
          this.logger.error(`Batch ${index + 1} failed: ${err?.message}`);
          failed += batch.length;
        }
      }),
    );

    await Promise.all(batchTasks);

    this.logger.log(`Import complete. Total: ${total}, Imported: ${imported}, Failed: ${failed}`);
    return { total, imported, failed };
  }
  

  private async processBatch(batch: RedisKeyData[], redis: any): Promise<{ imported: number; failed: number }> {
    const pipeline = redis.pipeline();
    const bldcBatch: RedisKeyData[] = [];
    const tpcBatch: RedisKeyData[] = [];
    let imported = 0;
    let failed = 0;

    for (const item of batch) {
      const key = item.key;

      // Bldc keys are processed separately with an existence check
      if (key.endsWith(':bldc')) {
        bldcBatch.push(item);
        continue;
      }

      // TPC keys are processed separately: match by agcode (AFGK) + appcode (AFK),
      // update in-place if a matching key exists, otherwise insert as new key.
      if (key.endsWith(':tpc')) {
        tpcBatch.push(item);
        continue;
      }
      

      const value: any = typeof item.value === 'string' ? item.value : JSON.stringify(item.value);

      try {
        switch (item.type) {
          case 'string':
            pipeline.set(key, item.value as string);
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;

          case 'hash':
            pipeline.hset(key, item.value as Record<string, string>);
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;

          case 'list':
            pipeline.del(key);
            pipeline.rpush(key, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;

          case 'set':
            pipeline.sadd(key, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;

          case 'zset': {
            const members = item.value as { score: number; member: string }[];
            const args = members.flatMap((m) => [m.score, m.member]);
            pipeline.zadd(key, ...args);
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;
          }

          case 'ReJSON-RL':
          case 'json': {
            const parsedValue = JSON.parse(value);
            pipeline.call('JSON.SET', key, '$', JSON.stringify(parsedValue?.data));
            if (item.ttl && item.ttl > 0) pipeline.expire(key, item.ttl);
            break;
          }

          default:
            this.logger.warn(`Unknown type "${item.type}" for key "${key}"`);
            failed++;
            continue;
        }
        imported++;
      } catch (err: any) {
        this.logger.error(`Error queuing key "${key}": ${err.message}`);
        failed++;
      }
    }

    await pipeline.exec();

    // Process bldc keys individually: find existing key by pattern (CK-wildcarded)
    // and update it in-place; insert only when no matching key exists yet.
    for (const item of bldcBatch) {
      const key = item.key;
      const value: any = typeof item.value === 'string' ? item.value : JSON.stringify(item.value);

      try {
       
        const keyParts = key.split(':');
        const ckIdx = keyParts.indexOf('CK');
        if (ckIdx !== -1) keyParts[ckIdx + 1] = '*';
        const searchPattern = keyParts.join(':');

        const existingKeys: string[] = await redis.keys(searchPattern);
        const targetKey = existingKeys.length > 0 ? existingKeys[0] : key;
        const isUpdate = existingKeys.length > 0;

        switch (item.type) {
          case 'string':
            await redis.set(targetKey, item.value as string);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'hash':
            await redis.hset(targetKey, item.value as Record<string, string>);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'list':
            await redis.del(targetKey);
            await redis.rpush(targetKey, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'set':
            await redis.sadd(targetKey, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'zset': {
            const members = item.value as { score: number; member: string }[];
            const args = members.flatMap((m) => [m.score, m.member]);
            await redis.zadd(targetKey, ...args);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;
          }

          case 'ReJSON-RL':
          case 'json': {
            const parsedValue = JSON.parse(value);
            await redis.call('JSON.SET', targetKey, '$', JSON.stringify(parsedValue?.data));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;
          }

          default:
            this.logger.warn(`Unknown type "${item.type}" for bldc key "${key}"`);
            failed++;
            continue;
        }

        this.logger.log(`bldc key ${isUpdate ? 'updated' : 'inserted'}: ${targetKey}`);
        imported++;
      } catch (err: any) {
        this.logger.error(`Error processing bldc key "${key}": ${err.message}`);
        failed++;
      }
    }

    // Process TPC keys individually.
    // Search for an existing :tpc key with the same AFGK (agcode) and AFK (appcode)
    // by wildcarding only the CK segment. If found, update that key; otherwise insert
    // the imported key as new. Unmatched existing TPC keys are left untouched.
    for (const item of tpcBatch) {
      const key = item.key;
      const value: any = typeof item.value === 'string' ? item.value : JSON.stringify(item.value);

      try {
        const keyParts = key.split(':');

        // Extract agcode (AFGK) and appcode (AFK) from the imported key for logging
        const afgkIdx = keyParts.indexOf('AFGK');
        const afkIdx  = keyParts.indexOf('AFK');
        const importAgcode  = afgkIdx !== -1 ? keyParts[afgkIdx + 1] : null;
        const importAppcode = afkIdx  !== -1 ? keyParts[afkIdx  + 1] : null;

        // Build search pattern: wildcard CK, keep AFGK and AFK fixed
        const searchParts = [...keyParts];
        const ckIdx = searchParts.indexOf('CK');
        if (ckIdx !== -1) searchParts[ckIdx + 1] = '*';
        const searchPattern = searchParts.join(':');

        const existingKeys: string[] = await redis.keys(searchPattern);

        // Among results, find the first key whose AFGK and AFK match the import key
        let matchedKey: string | null = null;
        for (const existKey of existingKeys) {
          const existParts  = existKey.split(':');
          const eAfgkIdx    = existParts.indexOf('AFGK');
          const eAfkIdx     = existParts.indexOf('AFK');
          const existAgcode  = eAfgkIdx !== -1 ? existParts[eAfgkIdx + 1] : null;
          const existAppcode = eAfkIdx  !== -1 ? existParts[eAfkIdx  + 1] : null;
          if (existAgcode === importAgcode && existAppcode === importAppcode) {
            matchedKey = existKey;
            break;
          }
        }

        // Update the matched existing key, or insert using the imported key name
        const targetKey = matchedKey ?? key;
        const isUpdate  = matchedKey !== null;

        if (isUpdate) {
          console.log(`[TPC] EXISTS — updating existing key: "${targetKey}" (imported key: "${key}")`);
        } else {
          console.log(`[TPC] NEW — inserting key: "${key}"`);
        }

        switch (item.type) {
          case 'string':
            await redis.set(targetKey, item.value as string);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'hash':
            await redis.hset(targetKey, item.value as Record<string, string>);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'list':
            await redis.del(targetKey);
            await redis.rpush(targetKey, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'set':
            await redis.sadd(targetKey, ...(item.value as string[]));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;

          case 'zset': {
            const members = item.value as { score: number; member: string }[];
            const args = members.flatMap((m) => [m.score, m.member]);
            await redis.zadd(targetKey, ...args);
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;
          }

          case 'ReJSON-RL':
          case 'json': {
            const parsedValue = JSON.parse(value);
            await redis.call('JSON.SET', targetKey, '$', JSON.stringify(parsedValue?.data));
            if (item.ttl && item.ttl > 0) await redis.expire(targetKey, item.ttl);
            break;
          }

          default:
            this.logger.warn(`Unknown type "${item.type}" for tpc key "${key}"`);
            failed++;
            continue;
        }

        this.logger.log(`tpc key ${isUpdate ? 'updated' : 'inserted'} [AFGK:${importAgcode} AFK:${importAppcode}]: ${targetKey}`);
        imported++;
      } catch (err: any) {
        this.logger.error(`Error processing tpc key "${key}": ${err.message}`);
        failed++;
      }
    }

    return { imported, failed };
  }

  private async processDfsBatch(batch: RedisKeyData[], dfsConfig: any): Promise<{ imported: number; failed: number }> {
    let imported = 0;
    let failed = 0;

    for (const item of batch) {
      try {
        const value: any = typeof item.value === 'string' ? JSON.parse(item.value) : item.value;
        await this.saveToDFS(dfsConfig, item.key, value, '');
        imported++;
      } catch (err: any) {
        this.logger.error(`Error saving to DFS for key "${item.key}": ${err.message}`);
        failed++;
      }
    }

    return { imported, failed };
  }

  private async processMongoBatch(batch: RedisKeyData[], mongoConfig: any): Promise<{ imported: number; failed: number }> {
    let imported = 0;
    let failed = 0;

    for (const item of batch) {
      try {
        const value: any = typeof item.value === 'string' ? JSON.parse(item.value) : item.value;
        await this.saveToMongoDB(mongoConfig, item.key, value, '');
        imported++;
      } catch (err: any) {
        this.logger.error(`Error saving to MongoDB for key "${item.key}": ${err.message}`);
        failed++;
      }
    }

    return { imported, failed };
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  

}
  
