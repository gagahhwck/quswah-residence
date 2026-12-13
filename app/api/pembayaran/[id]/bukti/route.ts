import { getCloudinaryClient } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser } from "@/lib/session";

const MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!hasPermission(user, "pembayaran.verifikasi")) {
    return new Response("Tidak diizinkan.", { status: 403 });
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return new Response("Pembayaran tidak ditemukan.", { status: 404 });

  const pembayaran = await prisma.pembayaran.findUnique({
    where: { id },
    select: { buktiAssetId: true, buktiFormat: true },
  });
  const mimeType = pembayaran?.buktiFormat ? MIME_TYPES[pembayaran.buktiFormat.toLowerCase()] : null;
  if (!pembayaran?.buktiAssetId || !pembayaran.buktiFormat || !mimeType) {
    return new Response("Bukti pembayaran tidak ditemukan.", { status: 404 });
  }

  const cloudinary = getCloudinaryClient();
  const downloadUrl = cloudinary.utils.private_download_url(pembayaran.buktiAssetId, pembayaran.buktiFormat, {
    resource_type: "image",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 60,
  });

  let upstream: Response;
  try {
    upstream = await fetch(downloadUrl, { cache: "no-store" });
  } catch (error) {
    console.error("Gagal mengambil bukti pembayaran dari Cloudinary.", error);
    return new Response("Bukti pembayaran gagal dimuat.", { status: 502 });
  }
  if (!upstream.ok || !upstream.body) {
    return new Response("Bukti pembayaran gagal dimuat.", { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition": "inline",
      "Content-Type": mimeType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
