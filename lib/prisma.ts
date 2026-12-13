import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const url = new URL(process.env.DATABASE_URL!);
const g = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port),
      user: url.username,
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
    }),
  });
}

export const prisma =
  process.env.NODE_ENV !== "production" && g.prisma instanceof PrismaClient
    ? g.prisma
    : createPrismaClient();

if (process.env.NODE_ENV !== "production") g.prisma = prisma;