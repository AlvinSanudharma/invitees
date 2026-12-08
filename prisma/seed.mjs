import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be set before running the admin seeder.`);
  return value;
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derivedKey}`;
}

const email = requiredEnv("ADMIN_EMAIL").toLowerCase();
const password = requiredEnv("ADMIN_PASSWORD");
const name = process.env.ADMIN_NAME?.trim() || "Invitees Admin";

if (password.length < 8) throw new Error("ADMIN_PASSWORD must contain at least 8 characters.");

try {
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash: hashPassword(password), role: "CONTENT_ADMIN" },
    create: { email, name, passwordHash: hashPassword(password), role: "CONTENT_ADMIN" },
    select: { id: true, email: true, name: true, role: true },
  });

  console.log(`Admin account ready: ${user.email} (${user.role})`);
} finally {
  await prisma.$disconnect();
}
