"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

function bulanWajib(form: FormData) {
  const bulan = String(form.get("mulai") ?? "");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(bulan)) throw new Error("Bulan berlaku tidak valid.");
  return new Date(`${bulan}-01T00:00:00.000Z`);
}

export async function simpanRumah(form: FormData) {
  await requirePermission("rumah.kelola");
  const nomor = String(form.get("nomor") ?? "").trim();
  if (!nomor || nomor.length > 191) throw new Error("Nomor rumah wajib diisi (maksimal 191 karakter).");
  const mulaiIuran = bulanWajib(form);
  const idRaw = String(form.get("id") ?? "");

  if (idRaw) {
    const id = Number(idRaw);
    if (!Number.isInteger(id) || id < 1) throw new Error("ID rumah tidak valid.");
    await prisma.rumah.update({ where: { id }, data: { nomor, mulaiIuran, aktif: true } });
  } else {
    await prisma.rumah.upsert({
      where: { nomor },
      update: { mulaiIuran, aktif: true },
      create: { nomor, mulaiIuran },
    });
  }
  revalidatePath("/dashboard/kas/pengaturan");
  revalidatePath("/dashboard/pengguna");
  revalidatePath("/dashboard/kas/bayar");
  revalidatePath("/dashboard");
}

export async function simpanTarif(form: FormData) {
  await requirePermission("tarif.kelola");
  const berlakuMulai = bulanWajib(form);
  const nominal = Number(form.get("nominal") ?? 0);
  if (!Number.isSafeInteger(nominal) || nominal < 1) throw new Error("Nominal tarif harus bilangan bulat positif.");
  await prisma.tarif.upsert({
    where: { berlakuMulai },
    update: { nominal },
    create: { berlakuMulai, nominal },
  });
  revalidatePath("/dashboard/kas/pengaturan");
}

export async function nonaktifkanRumah(form: FormData) {
  await requirePermission("rumah.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID rumah tidak valid.");
  await prisma.rumah.update({ where: { id }, data: { aktif: false } });
  revalidatePath("/dashboard/kas/pengaturan");
  revalidatePath("/dashboard/pengguna");
}

export async function hapusTarif(form: FormData) {
  await requirePermission("tarif.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID tarif tidak valid.");
  await prisma.tarif.delete({ where: { id } });
  revalidatePath("/dashboard/kas/pengaturan");
}