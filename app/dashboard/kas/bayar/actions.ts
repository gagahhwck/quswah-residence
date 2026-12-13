"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser, requireBendahara } from "@/lib/session";
import { hitungTagihan } from "@/lib/iuran";
import { deleteCloudinaryImage, getCloudinaryClient } from "@/lib/cloudinary";
import type { MetodeBayar } from "@/generated/prisma/enums";

type PengajuanState = { type: "error" | "success"; message: string } | null;
const MAX_BUKTI_BYTES = 2 * 1024 * 1024;
const ALLOWED_BUKTI_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function uploadBukti(file: File) {
  const cloudinary = getCloudinaryClient();
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  return cloudinary.uploader.upload(`data:${file.type};base64,${base64}`, {
    folder: "quswah/bukti-iuran",
    resource_type: "image",
    type: "authenticated",
    unique_filename: true,
    overwrite: false,
  });
}

export async function ajukan(_: PengajuanState, form: FormData): Promise<PengajuanState> {
  const user = await requireUser();
  const canManagePayments = hasPermission(user, "pembayaran.verifikasi");
  const rumahId = canManagePayments ? Number(form.get("rumahId")) : user.rumahId;
  const jumlah = Number(form.get("jumlah"));
  const metodeRaw = String(form.get("metode") ?? "");
  if (!rumahId || !Number.isInteger(rumahId) || !Number.isInteger(jumlah) || jumlah < 1 || jumlah > 60) {
    return { type: "error", message: "Rumah atau jumlah bulan tidak valid." };
  }
  if (metodeRaw !== "TUNAI" && metodeRaw !== "TRANSFER" && metodeRaw !== "QRIS") {
    return { type: "error", message: "Metode pembayaran tidak valid." };
  }
  const metode: MetodeBayar = metodeRaw;
  const buktiField = form.get("bukti");
  if (buktiField !== null && !(buktiField instanceof File)) {
    return { type: "error", message: "File bukti pembayaran tidak valid." };
  }
  const buktiFile = buktiField instanceof File && buktiField.size > 0 ? buktiField : null;
  if (metode !== "TUNAI" && !buktiFile) {
    return { type: "error", message: "Unggah bukti pembayaran untuk metode transfer atau QRIS." };
  }
  if (buktiFile && !ALLOWED_BUKTI_TYPES.has(buktiFile.type)) {
    return { type: "error", message: "Format bukti harus JPG, PNG, atau WebP." };
  }
  if (buktiFile && buktiFile.size > MAX_BUKTI_BYTES) {
    return { type: "error", message: "Ukuran bukti pembayaran maksimal 2 MB." };
  }

  const rumah = await prisma.rumah.findUnique({ where: { id: rumahId }, select: { aktif: true } });
  if (!rumah?.aktif) return { type: "error", message: "Rumah tidak ditemukan atau sudah nonaktif." };
  if (await prisma.pembayaran.findFirst({ where: { rumahId, status: "MENUNGGU" } })) {
    return { type: "error", message: "Masih ada pembayaran yang menunggu verifikasi untuk rumah ini." };
  }

  const { bulan, total } = await hitungTagihan(rumahId, jumlah);
  let uploadedBukti: { public_id: string; format: string } | null = null;
  if (buktiFile) {
    try {
      const upload = await uploadBukti(buktiFile);
      uploadedBukti = { public_id: upload.public_id, format: upload.format };
    } catch (error) {
      console.error("Gagal mengunggah bukti pembayaran ke Cloudinary.", error);
      return { type: "error", message: "Bukti gagal diunggah. Periksa konfigurasi Cloudinary lalu coba lagi." };
    }
  }

  try {
    await prisma.pembayaran.create({
      data: {
        rumahId,
        jumlahBulan: jumlah,
        metode,
        nominal: total,
        bulanMulai: bulan[0].periode,
        dibuatOlehId: user.id,
        buktiAssetId: uploadedBukti?.public_id,
        buktiFormat: uploadedBukti?.format,
      },
    });
  } catch (error) {
    if (uploadedBukti) {
      try {
        await deleteCloudinaryImage(uploadedBukti.public_id, "authenticated");
      } catch (cleanupError) {
        console.error("Gagal membersihkan bukti yatim di Cloudinary.", cleanupError);
      }
    }
    throw error;
  }
  revalidatePath("/dashboard/kas/bayar");
  return { type: "success", message: "Pengajuan pembayaran berhasil dicatat dan menunggu verifikasi." };
}

export async function putuskan(form: FormData) {
  const user = await requireBendahara();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID pembayaran tidak valid.");
  const aksi = String(form.get("aksi") ?? "");
  if (aksi !== "setuju" && aksi !== "tolak") throw new Error("Keputusan pembayaran tidak valid.");
  const p = await prisma.pembayaran.findUnique({ where: { id } });
  if (!p || p.status !== "MENUNGGU") throw new Error("Pembayaran tidak ditemukan atau sudah diproses.");

  if (aksi === "tolak") {
    await prisma.pembayaran.update({ where: { id }, data: { status: "DITOLAK" } });
  } else {
    const { bulan, total } = await hitungTagihan(p.rumahId, p.jumlahBulan);
    if (total !== p.nominal) throw new Error("Tarif berubah sejak pengajuan. Tolak pembayaran ini lalu ajukan ulang.");
    await prisma.$transaction([
      prisma.pembayaran.update({
        where: { id, status: "MENUNGGU" },
        data: { status: "TERVERIFIKASI", verifikatorId: user.id, diverifikasiAt: new Date() },
      }),
      prisma.iuran.createMany({ data: bulan.map((b) => ({ ...b, rumahId: p.rumahId, pembayaranId: id })) }),
    ]);
  }
  revalidatePath("/dashboard/kas/bayar");
  revalidatePath("/dashboard");
}