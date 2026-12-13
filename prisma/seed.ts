import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { DEFAULT_ROLE_PERMISSIONS, PERMISSION_CATALOG } from "../lib/permissions";

async function main() {
  for (const nama of ["super_admin", "admin", "bendahara", "warga"]) {
    await prisma.role.upsert({ where: { nama }, update: {}, create: { nama } });
  }

  for (const { kode } of PERMISSION_CATALOG) {
    await prisma.permission.upsert({ where: { kode }, update: {}, create: { kode } });
  }

  for (const [nama, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    await prisma.role.update({
      where: { nama },
      data: { permissions: { connect: permissions.map((kode) => ({ kode })) } },
    });
  }

  await prisma.profilSitus.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, nama: "Quswah Residence", deskripsi: "Portal informasi warga" },
  });

  const noWa = "085174199524";
  const existingAdmin = await prisma.user.findUnique({ where: { noWa }, select: { id: true } });
  if (!existingAdmin) {
    const seedPassword = process.env.SEED_PASSWORD;
    if (!seedPassword) throw new Error("Set SEED_PASSWORD before creating the initial super admin.");
    await prisma.user.create({
      data: {
        nama: "Super Admin",
        noWa,
        passwordHash: await bcrypt.hash(seedPassword, 10),
        role: { connect: { nama: "super_admin" } },
      },
    });
  }
}

main().finally(() => prisma.$disconnect());