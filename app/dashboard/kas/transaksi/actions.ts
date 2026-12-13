"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

function ambilId(form: FormData) {
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID transaksi tidak valid.");
  return id;
}

function ambilTanggal(form: FormData) {
  const value = String(form.get("tanggal") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Tanggal transaksi tidak valid.");
  const tanggal = new Date(`${value}T00:00:00.000Z`);
  if (tanggal.toISOString().slice(0, 10) !== value) throw new Error("Tanggal transaksi tidak valid.");
  return tanggal;
}

function ambilNominal(form: FormData) {
  const nominal = Number(form.get("nominal") ?? 0);
  if (!Number.isSafeInteger(nominal) || nominal < 1 || nominal > 2_147_483_647) {
    throw new Error("Nominal harus bilangan bulat positif dan tidak melebihi batas database.");
  }
  return nominal;
}

function ambilKeterangan(form: FormData) {
  const keterangan = String(form.get("keterangan") ?? "").trim();
  if (!keterangan || keterangan.length > 10_000) throw new Error("Keterangan wajib diisi (maksimal 10.000 karakter).");
  return keterangan;
}

function ambilUrlNota(form: FormData) {
  const value = String(form.get("notaUrl") ?? "").trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if ((url.protocol !== "http:" && url.protocol !== "https:") || url.toString().length > 191) throw new Error();
    return url.toString();
  } catch {
    throw new Error("URL nota harus menggunakan http atau https dan maksimal 191 karakter.");
  }
}

function refreshKas() {
  revalidatePath("/dashboard/kas/transaksi");
  revalidatePath("/dashboard");
}

export async function tambahPemasukan(form: FormData) {
  const user = await requirePermission("pemasukan.kelola");
  await prisma.pemasukanLain.create({
    data: {
      tanggal: ambilTanggal(form),
      nominal: ambilNominal(form),
      keterangan: ambilKeterangan(form),
      dicatatId: user.id,
    },
  });
  refreshKas();
}

export async function ubahPemasukan(form: FormData) {
  await requirePermission("pemasukan.kelola");
  const id = ambilId(form);
  const result = await prisma.pemasukanLain.updateMany({
    where: { id, dibatalkanAt: null },
    data: {
      tanggal: ambilTanggal(form),
      nominal: ambilNominal(form),
      keterangan: ambilKeterangan(form),
    },
  });
  if (result.count !== 1) throw new Error("Pemasukan tidak ditemukan atau sudah dibatalkan.");
  refreshKas();
}

export async function batalkanPemasukan(form: FormData) {
  await requirePermission("pemasukan.kelola");
  const result = await prisma.pemasukanLain.updateMany({
    where: { id: ambilId(form), dibatalkanAt: null },
    data: { dibatalkanAt: new Date() },
  });
  if (result.count !== 1) throw new Error("Pemasukan tidak ditemukan atau sudah dibatalkan.");
  refreshKas();
}

export async function tambahPengeluaran(form: FormData) {
  const user = await requirePermission("pengeluaran.kelola");
  const kategori = String(form.get("kategori") ?? "").trim();
  if (!kategori || kategori.length > 191) throw new Error("Kategori wajib diisi (maksimal 191 karakter).");
  await prisma.pengeluaran.create({
    data: {
      tanggal: ambilTanggal(form),
      kategori,
      nominal: ambilNominal(form),
      keterangan: ambilKeterangan(form),
      notaUrl: ambilUrlNota(form),
      dicatatId: user.id,
    },
  });
  refreshKas();
}

export async function ubahPengeluaran(form: FormData) {
  await requirePermission("pengeluaran.kelola");
  const id = ambilId(form);
  const kategori = String(form.get("kategori") ?? "").trim();
  if (!kategori || kategori.length > 191) throw new Error("Kategori wajib diisi (maksimal 191 karakter).");
  const result = await prisma.pengeluaran.updateMany({
    where: { id, dibatalkanAt: null },
    data: {
      tanggal: ambilTanggal(form),
      kategori,
      nominal: ambilNominal(form),
      keterangan: ambilKeterangan(form),
      notaUrl: ambilUrlNota(form),
    },
  });
  if (result.count !== 1) throw new Error("Pengeluaran tidak ditemukan atau sudah dibatalkan.");
  refreshKas();
}

export async function batalkanPengeluaran(form: FormData) {
  await requirePermission("pengeluaran.kelola");
  const result = await prisma.pengeluaran.updateMany({
    where: { id: ambilId(form), dibatalkanAt: null },
    data: { dibatalkanAt: new Date() },
  });
  if (result.count !== 1) throw new Error("Pengeluaran tidak ditemukan atau sudah dibatalkan.");
  refreshKas();
}
