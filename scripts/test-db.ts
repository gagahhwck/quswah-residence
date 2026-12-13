
import "dotenv/config";
import { prisma } from "../lib/prisma";

async function main() {
  console.log("Testing TiDB connection...");

  await prisma.$connect();

  const result = await prisma.$queryRaw`SELECT 1 AS connection_test`;

  console.log("Connection successful:", result);
}

main()
  .catch((error) => {
    console.error("Database connection failed:");
    console.dir(error, { depth: 10 });
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
