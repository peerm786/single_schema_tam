import * as crypto from 'crypto';

/**
* Encryption payload structure
*/
export interface EncryptedPayload {
  v: 1;
  iv: string;
  tag: string;
  data: string;
}

/**
* AES-256-GCM configuration
*/
const ALGORITHM = 'aes-256-gcm' as const;
const IV_LENGTH = 12;
const KEY_LENGTH = 32;

/**
* Load encryption keys once at module initialization
*/
const REDIS_KEY = (() => {
  if (!process.env.REDIS_AES_KEY) {
    throw new Error('REDIS_AES_KEY is not set');
  }

  const key = Buffer.from(process.env.REDIS_AES_KEY, 'base64');

  if (key.length !== KEY_LENGTH) {
    throw new Error(`REDIS_AES_KEY must be 32 bytes, got ${key.length}`);
  }

  return key;
})();

const VITE_KEY = (() => {
  if (!process.env.VITE_AES_KEY) {
    throw new Error('VITE_AES_KEY is not set');
  }

  const key = Buffer.from(process.env.VITE_AES_KEY, 'base64');

  if (key.length !== KEY_LENGTH) {
    throw new Error(`VITE_AES_KEY must be 32 bytes, got ${key.length}`);
  }

  return key;
})();

/**
* Encrypt data using AES-256-GCM with specified key
*/
function encryptWithKey(value: unknown, key: Buffer): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const plaintext = JSON.stringify(value);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);

  const payload: EncryptedPayload = {
    v: 1,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: ciphertext.toString('base64'),
  };

  return JSON.stringify(payload);
}

/**
* Decrypt data using AES-256-GCM with specified key
*/
function decryptWithKey<T = unknown>(payload: string, key: Buffer): T {
  const parsed: EncryptedPayload = JSON.parse(payload);

  if (parsed.v !== 1) {
    throw new Error(`Unsupported version: ${parsed.v}`);
  }

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(parsed.iv, 'base64')
  );

  decipher.setAuthTag(Buffer.from(parsed.tag, 'base64'));

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(parsed.data, 'base64')),
    decipher.final(),
  ]);

  return JSON.parse(plaintext.toString('utf8')) as T;
}

/**
* Encrypt data using NEXT_PUBLIC_REDIS_AES_KEY (for storage)
*/
export function encrypt(value: unknown): string {
  return encryptWithKey(value, REDIS_KEY);
}

/**
* Decrypt data using NEXT_PUBLIC_REDIS_AES_KEY (from storage)
*/
export function decrypt<T = unknown>(payload: string): T {
  return decryptWithKey<T>(payload, REDIS_KEY);
}

/**
* Encrypt data using NEXT_PUBLIC_VITE_AES_KEY (for client communication)
*/
export function encryptForClient(value: unknown): string {
  return encryptWithKey(value, VITE_KEY);
}

/**
* Decrypt data using NEXT_PUBLIC_VITE_AES_KEY (from client)
*/
export function decryptFromClient<T = unknown>(payload: string): T {
  return decryptWithKey<T>(payload, VITE_KEY);
}