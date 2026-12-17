import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const options = {
  N: 131072,
  r: 8,
  p: 1,
  maxmem: 256 * 1024 * 1024,
};

const MAX_CONCURRENT_HASHES = 2;

let activeHashes = 0;

export class PasswordHashBusyError extends Error {
  constructor() {
    super("Authentication service is busy. Please try again.");
    this.name = "PasswordHashBusyError";
  }
}

async function scryptAsync(
  password: string,
  salt: string
): Promise<Buffer> {
  if (activeHashes >= MAX_CONCURRENT_HASHES) {
    throw new PasswordHashBusyError();
  }

  activeHashes++;

  try {
    return await new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, 64, options, (error, derivedKey) => {
        if (error) {
          reject(error);
        } else {
          resolve(derivedKey);
        }
      });
    });
  } finally {
    activeHashes--;
  }
}

export async function hashPassword(
  password: string
): Promise<string> {
  const salt = randomBytes(16).toString("hex");

  const hash = await scryptAsync(password, salt);

  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(":");

  if (parts.length !== 2) {
    return false;
  }

  const [salt, hash] = parts;

  if (
    !salt ||
    !hash ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/.test(hash)
  ) {
    return false;
  }

  const derivedHash = await scryptAsync(password, salt);

  return timingSafeEqual(
    Buffer.from(hash, "hex"),
    derivedHash
  );
}