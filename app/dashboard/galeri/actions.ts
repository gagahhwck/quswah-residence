"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { normalizeGalleryImageUrl } from "@/lib/gallery-image-url";
import { deleteCloudinaryAsset, getCloudinaryClient } from "@/lib/cloudinary";

const MAX_FOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_FOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function ambilData(form: FormData, existingPhoto?: { fotoUrl: string; assetId: string | null }) {
  const fotoUrlRaw = String(form.get("fotoUrl") ?? "").trim();
  const keterangan = String(form.get("keterangan") ?? "").trim();
  const pengumumanRaw = String(form.get("pengumumanId") ?? "");
  const pengumumanId = pengumumanRaw ? Number(pengumumanRaw) : null;
  const fileField = form.get("fotoFile");
  if (fileField !== null && !(fileField instanceof File)) {
    throw new Error("File foto galeri tidak valid.");
  }
  const fotoFile = fileField instanceof File && fileField.size > 0 ? fileField : null;

  if (keterangan.length > 2000) throw new Error("Keterangan maksimal 2000 karakter.");
  if (pengumumanId !== null && (!Number.isInteger(pengumumanId) || pengumumanId < 1)) {
    throw new Error("Pengumuman terkait tidak valid.");
  }

  if (fotoFile && !ALLOWED_FOTO_TYPES.has(fotoFile.type)) {
    throw new Error("Format foto harus JPG, PNG, atau WebP.");
  }
  if (fotoFile && fotoFile.size > MAX_FOTO_BYTES) {
    throw new Error("Ukuran file foto maksimal 2 MB.");
  }

  let fotoUrl: string;
  let assetId: string | null = null;
  if (fotoFile) {
    const base64 = Buffer.from(await fotoFile.arrayBuffer()).toString("base64");
    try {
      const upload = await getCloudinaryClient().uploader.upload(
        `data:${fotoFile.type};base64,${base64}`,
        {
          folder: "quswah/galeri",
          resource_type: "image",
          unique_filename: true,
          overwrite: false,
        },
      );
      fotoUrl = upload.secure_url;
      assetId = upload.asset_id;
    } catch (error) {
      console.error("Gagal mengunggah foto galeri ke Cloudinary.", error);
      throw new Error("Foto gagal diunggah ke Cloudinary. Periksa konfigurasi lalu coba lagi.");
    }
  } else {
    try {
      fotoUrl = normalizeGalleryImageUrl(fotoUrlRaw, true);
    } catch {
      throw new Error("URL foto tidak valid. Untuk Google Drive, gunakan link berbagi file gambar.");
    }
    if (fotoUrl.length > 191) throw new Error("URL foto maksimal 191 karakter.");
    if (fotoUrl === existingPhoto?.fotoUrl) assetId = existingPhoto.assetId;
  }

  return { fotoUrl, assetId, keterangan: keterangan || null, pengumumanId };
}

async function hapusAsetBaruJikaGagal(data: { assetId: string | null }) {
  if (!data.assetId) return;
  try {
    await deleteCloudinaryAsset(data.assetId);
  } catch (error) {
    console.error("Gagal membersihkan foto galeri yatim di Cloudinary.", error);
  }
}

function refreshGaleri() {
  revalidatePath("/dashboard/galeri");
  revalidatePath("/galeri");
}

export async function tambahFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const data = await ambilData(form);
  try {
    await prisma.galeri.create({ data });
  } catch (error) {
    await hapusAsetBaruJikaGagal(data);
    throw error;
  }
  refreshGaleri();
}

export async function ubahFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID foto tidak valid.");
  const existingPhoto = await prisma.galeri.findUnique({
    where: { id },
    select: { fotoUrl: true, assetId: true },
  });
  if (!existingPhoto) throw new Error("Foto galeri tidak ditemukan.");
  const data = await ambilData(form, existingPhoto);
  try {
    await prisma.galeri.update({ where: { id }, data });
  } catch (error) {
    await hapusAsetBaruJikaGagal(data);
    throw error;
  }
  refreshGaleri();
  if (existingPhoto.assetId && existingPhoto.assetId !== data.assetId) {
    try {
      await deleteCloudinaryAsset(existingPhoto.assetId);
    } catch (error) {
      console.error("Gagal menghapus foto galeri lama dari Cloudinary.", error);
      throw new Error("Foto tersimpan, tetapi foto lama gagal dihapus dari Cloudinary.");
    }
  }
}

export async function hapusFoto(form: FormData) {
  await requirePermission("galeri.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID foto tidak valid.");
  const photo = await prisma.galeri.findUnique({
    where: { id },
    select: { assetId: true },
  });
  if (!photo) throw new Error("Foto galeri tidak ditemukan.");
  await prisma.galeri.delete({ where: { id } });
  refreshGaleri();
  if (photo.assetId) {
    try {
      await deleteCloudinaryAsset(photo.assetId);
    } catch (error) {
      console.error("Gagal menghapus foto galeri dari Cloudinary.", error);
      throw new Error("Foto dihapus dari galeri, tetapi asetnya gagal dihapus dari Cloudinary.");
    }
  }
}
