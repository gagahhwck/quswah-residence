import { v2 as cloudinary } from "cloudinary";

export function getCloudinaryClient() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary belum dikonfigurasi.");
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudinary;
}

export async function deleteCloudinaryImage(
  publicId: string,
  type: "upload" | "authenticated" = "upload",
) {
  const result = await getCloudinaryClient().uploader.destroy(publicId, {
    resource_type: "image",
    type,
    invalidate: true,
  });
  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error("Cloudinary tidak berhasil menghapus aset gambar.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function deleteCloudinaryAsset(assetId: string) {
  const response = await getCloudinaryClient().api.delete_resources_by_asset_ids(
    [assetId],
    { invalidate: true },
  );
  const deleted = isRecord(response) ? response.deleted : null;
  const result = isRecord(deleted) ? deleted[assetId] : null;
  if (result !== "deleted" && result !== "not_found" && result !== "not found") {
    throw new Error("Cloudinary tidak berhasil menghapus aset gambar.");
  }
}
