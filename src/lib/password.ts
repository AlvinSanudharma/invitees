import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;

  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  const [algorithm, salt, encodedHash] = passwordHash.split(":");
  if (algorithm !== "scrypt" || !salt || !encodedHash) return false;

  try {
    const expectedHash = Buffer.from(encodedHash, "hex");
    const derivedKey = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;
    return expectedHash.length === derivedKey.length && timingSafeEqual(expectedHash, derivedKey);
  } catch {
    return false;
  }
}
