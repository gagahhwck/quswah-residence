"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { normalizeGalleryImageUrl } from "@/lib/gallery-image-url";

function ambilData(form: FormData) {
  const fotoUrlRaw = String(form.get("fotoUrl") ?? "").trim();
  const keterangan = String(form.get("keterangan") ?? "").trim();
  const pengumumanRaw = String(form.get("pengumumanId") ?? "");
  const pengumumanId = pengumumanRaw ? Number(pengumumanRaw) : null;

  let fotoUrl: string;
  try {
    fotoUrl = normalizeGalleryImageUrl(fotoUrlRaw, true);
  } catch {
    throw new Error("URL foto tidak valid. Untuk Google Drive, gunakan link berbagi file gambar.");
  }
  if (fotoUrl.length > 191) throw new Error("URL foto maksimal 191 karakter.");
  if (keterangan.length > 2000) throw new Error("Keterangan maksimal 2000 karakter.");
  if (pengumumanId !== null && (!Number.isInteger(pengumumanId) || pengumumanId < 1)) {
    throw new Error("Pengumuman terkait tidak valid.");
  }
  return { fotoUrl, keterangan: keterangan || null, pengumumanId };
}

function refreshGaleri() {
  revalidatePath("/dashboard/galeri");
  revalidatePath("/galeri");
}

export async function tambahFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const data = ambilData(form);
  await prisma.galeri.create({ data });
  refreshGaleri();
}

export async function ubahFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID foto tidak valid.");
  await prisma.galeri.update({ where: { id }, data: ambilData(form) });
  refreshGaleri();
}

export async function hapusFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID foto tidak valid.");
  await prisma.galeri.delete({ where: { id } });
  refreshGaleri();
}
