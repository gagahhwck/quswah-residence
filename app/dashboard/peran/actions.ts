"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/session";
import { PERMISSION_CATALOG } from "@/lib/permissions";

const systemRoles = new Set(["super_admin", "admin", "bendahara", "warga"]);
const permissionCodes = new Set<string>(PERMISSION_CATALOG.map((permission) => permission.kode));

function ambilPermission(form: FormData) {
  const permissions = [...new Set(form.getAll("permission").map(String))];
  if (permissions.some((kode) => !permissionCodes.has(kode))) {
    throw new Error("Permission yang dipilih tidak dikenal.");
  }
  return permissions;
}

function validasiNama(nama: string) {
  if (!/^[a-z][a-z0-9_]{1,63}$/.test(nama)) {
    throw new Error("Nama role gunakan huruf kecil, angka, atau garis bawah (2–64 karakter).");
  }
}

export async function buatPeran(form: FormData) {
  await requireSuperAdmin();
  const nama = String(form.get("nama") ?? "").trim();
  validasiNama(nama);
  if (systemRoles.has(nama)) throw new Error("Nama tersebut sudah disediakan untuk role bawaan.");
  const permissions = ambilPermission(form);

  await prisma.$transaction(async (tx) => {
    const records = await Promise.all(
      permissions.map((kode) => tx.permission.upsert({
        where: { kode },
        update: {},
        create: { kode },
        select: { id: true },
      })),
    );
    await tx.role.create({
      data: { nama, permissions: { connect: records } },
    });
  });
  revalidatePath("/dashboard/peran");
  revalidatePath("/dashboard");
}

export async function simpanPeran(form: FormData) {
  await requireSuperAdmin();
  const id = Number(form.get("id"));
  const nama = String(form.get("nama") ?? "").trim();
  if (!Number.isInteger(id) || id < 1) throw new Error("ID role tidak valid.");
  validasiNama(nama);

  const role = await prisma.role.findUnique({ where: { id }, select: { nama: true } });
  if (!role) throw new Error("Role tidak ditemukan.");
  if (systemRoles.has(role.nama) && nama !== role.nama) {
    throw new Error("Nama role bawaan tidak dapat diubah.");
  }
  if (systemRoles.has(nama) && nama !== role.nama) {
    throw new Error("Nama tersebut sudah disediakan untuk role bawaan.");
  }
  const permissions = ambilPermission(form);

  await prisma.$transaction(async (tx) => {
    const records = await Promise.all(
      permissions.map((kode) => tx.permission.upsert({
        where: { kode },
        update: {},
        create: { kode },
        select: { id: true },
      })),
    );
    await tx.role.update({
      where: { id },
      data: { nama, permissions: { set: records } },
    });
  });
  revalidatePath("/dashboard/peran");
  revalidatePath("/dashboard");
}

export async function hapusPeran(form: FormData) {
  await requireSuperAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID role tidak valid.");
  const role = await prisma.role.findUnique({
    where: { id },
    select: { nama: true, _count: { select: { users: true } } },
  });
  if (!role) throw new Error("Role tidak ditemukan.");
  if (systemRoles.has(role.nama)) throw new Error("Role bawaan tidak dapat dihapus.");
  if (role._count.users > 0) throw new Error("Role masih digunakan oleh pengguna.");
  await prisma.role.delete({ where: { id } });
  revalidatePath("/dashboard/peran");
}
