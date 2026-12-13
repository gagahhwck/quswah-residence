"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

function ambilData(form: FormData) {
  const nama = String(form.get("nama")).trim();
  const noWa = String(form.get("noWa")).trim();
  const roleId = Number(form.get("roleId"));
  const rumahRaw = String(form.get("rumahId") ?? "");
  const rumahId = rumahRaw ? Number(rumahRaw) : null;

  if (!nama || nama.length > 191 || !/^\+?[0-9]{8,15}$/.test(noWa)) {
    throw new Error("Nama atau nomor WhatsApp tidak valid.");
  }
  if (!Number.isInteger(roleId) || roleId < 1 || (rumahId !== null && (!Number.isInteger(rumahId) || rumahId < 1))) {
    throw new Error("Role atau rumah tidak valid.");
  }
  return { nama, noWa, roleId, rumahId };
}

export async function buatPengguna(form: FormData) {
  const currentUser = await requirePermission("user.kelola");
  const data = ambilData(form);
  const passwordInput = String(form.get("password") ?? "");
  const password = passwordInput === "" ? data.noWa : passwordInput;
  if (password.length < 8) throw new Error("Password awal minimal 8 karakter.");

  const [role, rumah] = await Promise.all([
    prisma.role.findUnique({ where: { id: data.roleId } }),
    data.rumahId ? prisma.rumah.findUnique({ where: { id: data.rumahId } }) : Promise.resolve(null),
  ]);
  if (!role || (data.rumahId && !rumah)) throw new Error("Role atau rumah tidak ditemukan.");
  if (currentUser.role.nama !== "super_admin" && role.nama !== "warga") {
    throw new Error("Pengelola pengguna hanya dapat membuat akun warga.");
  }
  if (role.nama === "warga" && !rumah?.aktif) throw new Error("Pilih rumah aktif untuk akun warga.");

  await prisma.user.create({
    data: { ...data, passwordHash: await bcrypt.hash(password, 10) },
  });
  revalidatePath("/dashboard/pengguna");
}

export async function ubahPengguna(form: FormData) {
  const currentUser = await requirePermission("user.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID pengguna tidak valid.");
  const data = ambilData(form);
  const aktif = form.get("aktif") === "on";
  const password = String(form.get("password") ?? "");

  const [target, role, rumah] = await Promise.all([
    prisma.user.findUnique({ where: { id }, select: { id: true, rumahId: true, role: { select: { nama: true } } } }),
    prisma.role.findUnique({ where: { id: data.roleId } }),
    data.rumahId ? prisma.rumah.findUnique({ where: { id: data.rumahId } }) : Promise.resolve(null),
  ]);
  if (!target || !role || (data.rumahId && !rumah)) throw new Error("Pengguna, role, atau rumah tidak ditemukan.");
  if (currentUser.role.nama !== "super_admin" && target.role.nama !== "warga") {
    throw new Error("Akun pengurus hanya dapat dikelola oleh Super Admin.");
  }
  if (currentUser.role.nama !== "super_admin" && role.nama !== "warga") {
    throw new Error("Pengelola pengguna hanya dapat menetapkan role warga.");
  }
  if (role.nama === "warga" && (!rumah || (!rumah.aktif && target.rumahId !== rumah.id))) {
    throw new Error("Pilih rumah aktif untuk akun warga.");
  }
  if (password && password.length < 8) throw new Error("Password baru minimal 8 karakter.");
  if (target.role.nama === "super_admin" && (role.nama !== "super_admin" || !aktif)) {
    throw new Error("Akun super admin tidak dapat diturunkan rolenya atau dinonaktifkan di sini.");
  }
  if (currentUser.id === id && !aktif) throw new Error("Akun yang sedang digunakan tidak dapat dinonaktifkan.");

  await prisma.user.update({
    where: { id },
    data: {
      ...data,
      aktif,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });
  revalidatePath("/dashboard/pengguna");
  revalidatePath("/dashboard");
}
