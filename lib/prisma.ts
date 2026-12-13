
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const url = new URL(process.env.DATABASE_URL!);

const g = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  return new PrismaClient({
    adapter: new PrismaMariaDb({
      host: url.hostname,
      port: Number(url.port || 4000),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      ssl: true,
      connectionLimit: 3,
      connectTimeout: 10000,
    }),
  });
}

export const prisma =
  process.env.NODE_ENV !== "production" && g.prisma
    ? g.prisma
    : createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  g.prisma = prisma;
}
