import config from "../config/configs";

const IV_LENGTH_BYTES = 12;

/** Convert a 64-char hex string into a 32-byte Uint8Array. */
function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  if (!/^[0-9a-fA-F]{64}$/.test(clean)) {
    throw new Error("CUSTOMER_ID_ENCRYPTION_KEY must be a 64-character hex string (256-bit key).");
  }
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return bytes;
}

/** Encode a byte array as unpadded URL-safe Base64 (base64url). */
function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Decode an unpadded URL-safe Base64 (base64url) string into bytes. */
function base64UrlToBytes(token: string): Uint8Array {
  const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Import the 256-bit AES-GCM CryptoKey from config. */
async function getAesGcmKey(usage: KeyUsage[]): Promise<CryptoKey> {
  const rawKey = hexToBytes(config.CUSTOMER_ID_ENCRYPTION_KEY);
  return crypto.subtle.importKey(
    "raw",
    rawKey as BufferSource,
    { name: "AES-GCM" },
    false,
    usage
  );
}

/**
 * Encrypt a customerId using AES-256-GCM matching the backend layout:
 * `[ 12-byte random IV | ciphertext | 16-byte GCM auth tag ]` encoded as `base64url`.
 */
export async function encryptCustomerId(customerId: string | number): Promise<string> {
  const plaintext = String(customerId ?? "").trim();
  if (!plaintext) {
    throw new Error("customerId is required for encryption.");
  }

  const key = await getAesGcmKey(["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH_BYTES));
  const encodedText = new TextEncoder().encode(plaintext);

  // Web Crypto AES-GCM appends the 16-byte authentication tag to the ciphertext.
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encodedText
  );
  const encryptedBytes = new Uint8Array(encryptedBuffer);

  const combined = new Uint8Array(IV_LENGTH_BYTES + encryptedBytes.length);
  combined.set(iv, 0);
  combined.set(encryptedBytes, IV_LENGTH_BYTES);

  return bytesToBase64Url(combined);
}

/**
 * Decrypt a `base64url` AES-256-GCM token formatted as
 * `[ 12-byte IV | ciphertext | 16-byte GCM auth tag ]` back into plain text.
 */
export async function decryptCustomerId(encryptedToken: string): Promise<string> {
  const combined = base64UrlToBytes(encryptedToken.trim());
  if (combined.length <= IV_LENGTH_BYTES + 16) {
    throw new Error("Invalid encrypted token length.");
  }

  const iv = combined.subarray(0, IV_LENGTH_BYTES);
  const ciphertextWithTag = combined.subarray(IV_LENGTH_BYTES);
  const key = await getAesGcmKey(["decrypt"]);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertextWithTag
  );

  return new TextDecoder().decode(decryptedBuffer);
}

/**
 * Safely attempts to decrypt an encrypted customerId string.
 * Returns the original value unchanged if it is not a valid encrypted token.
 */
export async function tryDecryptCustomerId<T>(value: T): Promise<T | string> {
  if (typeof value !== "string" || value.trim().length <= IV_LENGTH_BYTES + 16) {
    return value;
  }
  try {
    return await decryptCustomerId(value);
  } catch {
    return value;
  }
}

/** Recursively clone an object/array and decrypt any `customerId` property. */
async function decryptNestedCustomerIds(node: any): Promise<any> {
  if (Array.isArray(node)) {
    return Promise.all(node.map((item) => decryptNestedCustomerIds(item)));
  }
  if (!node || typeof node !== "object") {
    return node;
  }

  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(node)) {
    if (key === "customerId") {
      result[key] = await tryDecryptCustomerId(val);
    } else if (val && typeof val === "object") {
      result[key] = await decryptNestedCustomerIds(val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

/**
 * Decrypt customer ID fields (`data.id` and any nested `customerId`) returned by
 * `get-customer-details-v2` so downstream Redux consumers receive plain IDs.
 */
export async function decryptCustomerDetailsPayload<T extends Record<string, any>>(
  payload: T
): Promise<T> {
  if (!payload?.data || typeof payload.data !== "object") {
    return payload;
  }

  const decryptedData = await decryptNestedCustomerIds(payload.data);
  if (decryptedData.id !== undefined) {
    decryptedData.id = await tryDecryptCustomerId(decryptedData.id);
  }

  return {
    ...payload,
    data: decryptedData,
  };
}

