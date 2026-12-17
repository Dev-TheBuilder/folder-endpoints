import { db } from "../config/database.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";

export class DuplicateEmailError extends Error {
  constructor() {
    super("Email is already registered");
    this.name = "DuplicateEmailError";
  }
}

export async function registerUser(input: RegisterInput) {
  const { name, email, password } = input;

  const existingUser = await db.orm.public.User
    .where({ email })
    .first();

  if (existingUser) {
    throw new DuplicateEmailError();
  }

  const passwordHash = await hashPassword(password);

  try {
    const user = await db.orm.public.User.create({
      name,
      email,
      passwordHash,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "sqlState" in error &&
      error.sqlState === "23505" &&
      "constraint" in error &&
      error.constraint === "users_email_key"
    ) {
      throw new DuplicateEmailError();
    }

    throw error;
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Invalid email or password");
    this.name = "InvalidCredentialsError";
  }
}
const DUMMY_PASSWORD_HASH =
  "0".repeat(32) + ":" + "0".repeat(128);
export async function loginUser(input: LoginInput) {
  const { email, password } = input;

  const user = await db.orm.public.User
    .where({ email })
    .first();

  const passwordHash =
  user?.passwordHash ?? DUMMY_PASSWORD_HASH;

const isPasswordValid = await verifyPassword(
  password,
  passwordHash
);

if (!user || !isPasswordValid) {
  throw new InvalidCredentialsError();
}
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}