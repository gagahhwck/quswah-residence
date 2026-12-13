export const PERMISSION_CATALOG = [
  { kode: "pengumuman.kelola", label: "Kelola pengumuman", kelompok: "Konten" },
  { kode: "galeri.kelola", label: "Kelola galeri", kelompok: "Konten" },
  { kode: "user.kelola", label: "Kelola pengguna", kelompok: "Akun & akses" },
  { kode: "kamera.kelola", label: "Kelola kamera CCTV", kelompok: "Akun & akses" },
  { kode: "profil.kelola", label: "Kelola profil situs", kelompok: "Akun & akses" },
  { kode: "pembayaran.verifikasi", label: "Verifikasi pembayaran iuran", kelompok: "Kas" },
  { kode: "pemasukan.kelola", label: "Kelola pemasukan lain", kelompok: "Kas" },
  { kode: "pengeluaran.kelola", label: "Kelola pengeluaran", kelompok: "Kas" },
  { kode: "rumah.kelola", label: "Kelola data rumah", kelompok: "Kas" },
  { kode: "tarif.kelola", label: "Kelola tarif iuran", kelompok: "Kas" },
] as const;

export const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: ["pengumuman.kelola", "galeri.kelola"],
  bendahara: ["pembayaran.verifikasi", "pemasukan.kelola", "pengeluaran.kelola", "rumah.kelola", "tarif.kelola"],
  warga: [],
};
