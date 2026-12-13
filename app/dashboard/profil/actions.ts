"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { deleteCloudinaryImage, getCloudinaryClient } from "@/lib/cloudinary";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function ownedLogoAssetId(logoUrl: string | null) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!logoUrl || !cloudName) return null;

  try {
    const url = new URL(logoUrl);
    if (url.hostname !== "res.cloudinary.com") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] !== cloudName || parts[1] !== "image" || parts[2] !== "upload") return null;

    const versionIndex = parts.findIndex((part, index) => index >= 3 && /^v\d+$/.test(part));
    if (versionIndex < 0) return null;
    const publicIdParts = parts.slice(versionIndex + 1);
    const lastPart = publicIdParts[publicIdParts.length - 1];
    if (!lastPart || !/\.(jpg|jpeg|png|webp)$/i.test(lastPart)) return null;

    publicIdParts[publicIdParts.length - 1] = lastPart.replace(/\.[^.]+$/, "");
    const publicId = publicIdParts.join("/");
    return publicId.startsWith("quswah/profil-situs/") ? publicId : null;
  } catch {
    return null;
  }
}

function validLogoUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    const normalized = url.toString();
    if (normalized.length > 2048) throw new Error();
    return normalized;
  } catch {
    throw new Error("URL logo harus menggunakan http atau https dan maksimal 2048 karakter.");
  }
}

async function uploadLogo(file: File) {
  if (!allowedTypes.has(file.type)) throw new Error("Format logo harus JPG, PNG, atau WebP.");
  if (file.size > MAX_LOGO_BYTES) throw new Error("Ukuran file logo maksimal 2 MB.");

  const cloudinary = getCloudinaryClient();
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const result = await cloudinary.uploader.upload(`data:${file.type};base64,${base64}`, {
    folder: "quswah/profil-situs",
    resource_type: "image",
    unique_filename: true,
    overwrite: false,
    transformation: [{ width: 512, height: 512, crop: "limit" }],
  });
  return { secureUrl: result.secure_url, publicId: result.public_id };
}

export async function simpanProfil(form: FormData) {
  await requirePermission("profil.kelola");
  const nama = String(form.get("nama") ?? "").trim();
  const deskripsi = String(form.get("deskripsi") ?? "").trim();
  const logoUrlForm = validLogoUrl(String(form.get("logoUrl") ?? "").trim());
  const file = form.get("logoFile");

  if (!nama || nama.length > 191 || !deskripsi || deskripsi.length > 191) {
    throw new Error("Nama dan deskripsi wajib diisi, maksimal 191 karakter.");
  }

  const existingProfile = await prisma.profilSitus.findUnique({
    where: { id: 1 },
    select: { logoUrl: true, logoAssetId: true },
  });
  const previousAssetId = existingProfile?.logoAssetId ?? ownedLogoAssetId(existingProfile?.logoUrl ?? null);
  let logoUrl = logoUrlForm;
  let logoAssetId = existingProfile && logoUrl === existingProfile.logoUrl
    ? existingProfile.logoAssetId ?? ownedLogoAssetId(existingProfile.logoUrl)
    : null;
  let uploadedLogo: Awaited<ReturnType<typeof uploadLogo>> | null = null;
  if (file instanceof File && file.size > 0) {
    uploadedLogo = await uploadLogo(file);
    logoUrl = uploadedLogo.secureUrl;
    logoAssetId = uploadedLogo.publicId;
  }

  try {
    await prisma.profilSitus.upsert({
      where: { id: 1 },
      update: { nama, deskripsi, logoUrl, logoAssetId },
      create: { id: 1, nama, deskripsi, logoUrl, logoAssetId },
    });
  } catch (error) {
    if (uploadedLogo) {
      try {
        await deleteCloudinaryImage(uploadedLogo.publicId);
      } catch (cleanupError) {
        console.error("Gagal membersihkan logo yatim di Cloudinary.", cleanupError);
      }
    }
    throw error;
  }

  revalidatePath("/", "layout");
  revalidatePath("/login");
  revalidatePath("/dashboard", "layout");

  if (previousAssetId && previousAssetId !== logoAssetId) {
    try {
      await deleteCloudinaryImage(previousAssetId);
    } catch (error) {
      console.error("Gagal menghapus logo lama dari Cloudinary.", error);
      throw new Error("Profil tersimpan, tetapi logo lama gagal dihapus dari Cloudinary.");
    }
  }
}
