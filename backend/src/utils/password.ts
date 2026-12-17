import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const options = {
  N: 131072,
  r: 8,
  p: 1,
  maxmem: 256 * 1024 * 1024,
};

function scryptAsync(
  password: string,
  salt: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, options, (error, derivedKey) => {
      if (error) {
        reject(error);
      } else {
        resolve(derivedKey);
      }
    });
  });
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

  if (!salt || !hash ||
      !/^[a-f0-9]{32}$/.test(salt) ||
      !/^[a-f0-9]{128}$/.test(hash)) {
    return false;
  }

  const derivedHash = await scryptAsync(password, salt);

  return timingSafeEqual(
    Buffer.from(hash, "hex"),
    derivedHash
  );
}