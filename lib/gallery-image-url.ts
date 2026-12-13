export function normalizeGalleryImageUrl(value: string, requireDriveFile = false) {
  const url = new URL(value);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("URL foto harus menggunakan http atau https.");
  }

  if (url.hostname === "drive.google.com" || url.hostname === "www.drive.google.com") {
    const filePath = /^\/file\/d\/([A-Za-z0-9_-]+)/.exec(url.pathname);
    const fileId = filePath?.[1] ?? url.searchParams.get("id");
    if (!fileId || !/^[A-Za-z0-9_-]+$/.test(fileId)) {
      if (requireDriveFile) throw new Error("Gunakan link berbagi Google Drive untuk satu file gambar.");
      return url.toString();
    }

    url.pathname = "/uc";
    url.search = "";
    url.searchParams.set("export", "view");
    url.searchParams.set("id", fileId);
  }

  return url.toString();
}
