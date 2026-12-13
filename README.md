# Portal Warga Perumahan

Portal informasi dan pengelolaan kas untuk warga lingkungan perumahan. Aplikasi ini bukan situs pemasaran properti. Nama, deskripsi, dan logo portal bisa diatur dari dashboard.

## Status fitur

- Halaman publik: beranda/carousel, tentang, kegiatan, galeri, dan footer dengan kredit desainer/pengembang; navigasi responsif dengan menu bawah di ponsel.
- Konten publik: pengumuman/kegiatan dan foto galeri dibaca dari database. Jika belum ada foto galeri, halaman menampilkan foto contoh.
- Login warga/pengurus memakai nomor WhatsApp dan password. Tombol Google masih demo dan belum terhubung ke OAuth.
- Dashboard menghitung iuran terverifikasi dan pemasukan aktif dikurangi pengeluaran aktif.
- Pengelolaan dashboard: pengumuman, galeri, pengguna, role/permission, transaksi kas, rumah, tarif iuran, dan profil situs. Pembayaran iuran terverifikasi memiliki kwitansi yang bisa dicetak atau disimpan sebagai PDF.
- CCTV masih berupa halaman persiapan; belum ada CRUD kamera atau live stream.

## Teknologi

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
- MySQL melalui Prisma ORM 7 dan driver adapter MariaDB.
- Session JWT dengan cookie HTTP-only.
- Cloudinary untuk upload logo, galeri, dan bukti pembayaran privat (opsional).

## Menjalankan secara lokal

Prasyarat: Node.js/npm dan MySQL atau MariaDB yang bisa diakses dari komputer pengembang.

1. Pasang dependency dan buat file environment lokal:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Buat database MySQL/MariaDB, lalu isi `DATABASE_URL` di `.env`. Contoh format:

   ```text
   mysql://USER:PASSWORD@localhost:3306/quswah_residence
   ```

   Jika username atau password berisi karakter khusus, URL-encode bagian tersebut.

3. Isi `SESSION_SECRET` dengan secret acak minimal 32 karakter. Bisa dibuat dengan:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Terapkan migrasi, generate Prisma Client, lalu jalankan seed:

   ```powershell
   npx prisma migrate deploy --config prisma7.config.ts
   npx prisma generate --config prisma7.config.ts
   npx prisma db seed --config prisma7.config.ts
   ```

   Seed membuat role, permission default, dan profil awal. Jika akun Super Admin awal belum ada, isi `SEED_PASSWORD` sebelum menjalankan seed. Seed tidak menimpa password akun yang sudah ada.

5. Jalankan aplikasi:

   ```powershell
   npm run dev
   ```

   Buka `http://localhost:3000`. Akun awal dibuat oleh seed; akun warga/pengurus selanjutnya dibuat melalui menu Pengguna.

Semua nilai rahasia dan alamat database harus berada di `.env` lokal atau secret manager deployment. Jangan commit `.env`, password, session secret, atau kredensial Cloudinary. Jangan menggunakan nomor kontak pribadi sebagai identitas seed di repository publik.

## Environment variables

| Variable | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Connection string MySQL/MariaDB. |
| `SESSION_SECRET` | Ya | Kunci penandatanganan JWT session; gunakan nilai acak dan rahasia. |
| `SEED_PASSWORD` | Kondisional | Password awal Super Admin; hanya dibutuhkan jika akun awal belum ada. |
| `CLOUDINARY_CLOUD_NAME` | Untuk upload logo/galeri/bukti | Nama cloud Cloudinary. |
| `CLOUDINARY_API_KEY` | Untuk upload logo/galeri/bukti | API key Cloudinary. |
| `CLOUDINARY_API_SECRET` | Untuk upload logo/galeri/bukti | API secret Cloudinary; jangan gunakan prefix `NEXT_PUBLIC_`. |

Logo juga bisa diatur dengan URL HTTP/HTTPS tanpa Cloudinary. Upload logo dan galeri menerima JPG, PNG, atau WebP hingga 2 MB. Setiap instance aplikasi membatasi pool MariaDB menjadi 3 koneksi; sesuaikan batas ini dengan kapasitas database dan jumlah instance deployment. Kredensial Cloudinary didapat dari dashboard akun dan harus disimpan di `.env` lokal atau secret manager deployment, bukan dikirim lewat chat atau ditaruh di kode.

## Peta halaman

### Publik

| URL | Fungsi |
| --- | --- |
| `/` | Beranda, carousel, dan kabar warga. |
| `/tentang` | Informasi tentang lingkungan. |
| `/kegiatan` | Kegiatan/pengumuman yang dipublikasikan. |
| `/galeri` | Foto galeri warga dari database atau foto contoh jika galeri kosong. |
| `/login` | Login warga dan pengurus. Link login tersedia di footer situs publik. |

### Dashboard

| URL | Fungsi |
| --- | --- |
| `/dashboard` | Ringkasan saldo, pemasukan, pengeluaran, dan transaksi terbaru. |
| `/dashboard/kas/bayar` | Pengajuan dan verifikasi pembayaran iuran serta pemeriksaan bukti. |
| `/dashboard/kas/rekap` | Rekap 12 bulan per rumah; hanya iuran terverifikasi yang dihitung lunas. |
| `/kwitansi/[id]` | Kwitansi pembayaran terverifikasi untuk warga satu rumah atau pengurus berizin; bisa dicetak/disimpan sebagai PDF. |
| `/dashboard/kas/transaksi` | CRUD pemasukan lain dan pengeluaran. Pembatalan transaksi mempertahankan riwayat. |
| `/dashboard/kas/pengaturan` | CRUD rumah dan tarif iuran. Rumah dinonaktifkan, bukan dihapus, agar relasi transaksi tetap aman. |
| `/dashboard/mading` | CRUD pengumuman dan kegiatan. |
| `/dashboard/galeri` | CRUD foto galeri. |
| `/dashboard/pengguna` | Membuat, mengubah, dan menonaktifkan akun. |
| `/dashboard/peran` | Role dan permission; khusus Super Admin. |
| `/dashboard/profil` | Nama, deskripsi, dan logo portal. |
| `/dashboard/kamera` | Halaman persiapan CCTV; belum ada live stream. |

## Login dan session

- Login memakai nomor WhatsApp dan password. Tidak ada pendaftaran mandiri; akun dibuat oleh administrator.
- Password disimpan sebagai hash bcrypt, bukan teks biasa.
- Saat membuat akun baru, password kosong akan menggunakan nomor WhatsApp persis seperti yang disimpan sebagai password awal. Saat mengedit akun, password kosong berarti tidak mengubah password.
- JWT disimpan di cookie `session` yang HTTP-only dan `SameSite=Lax`; cookie `Secure` aktif di production.
- Session berlaku 7 hari sejak login dan tidak diperpanjang otomatis saat dipakai. Membuka halaman publik tidak menghapus session; tombol Keluar menghapusnya.
- Akun yang dinonaktifkan tidak dapat menggunakan session untuk mengakses dashboard.

Password awal yang sama dengan nomor WhatsApp mudah ditebak. Gunakan hanya untuk onboarding akun warga, sampaikan secara pribadi, dan minta pengurus menggantinya melalui pengelolaan akun; jangan gunakan sebagai password akun administrator.

## Role dan permission

Authorization diperiksa di server pada halaman dan setiap Server Action. Menyembunyikan menu saja bukan pengamanan. Super Admin otomatis mendapat semua permission; pengelolaan role sendiri tetap khusus Super Admin.

| Role awal | Permission default |
| --- | --- |
| Super Admin | Semua permission. |
| Admin | Pengumuman dan galeri. |
| Bendahara | Verifikasi iuran, pemasukan lain, pengeluaran, rumah, dan tarif. |
| Warga | Tidak mendapat permission pengelolaan secara default. |

Permission yang bisa diberikan ke role:

- Konten: `pengumuman.kelola`, `galeri.kelola`.
- Akun & akses: `user.kelola`, `kamera.kelola`, `profil.kelola`.
- Kas: `pembayaran.verifikasi`, `pemasukan.kelola`, `pengeluaran.kelola`, `rumah.kelola`, `tarif.kelola`.

Role bawaan terlindungi dari penghapusan. Pengelola non-Super Admin yang memiliki `user.kelola` hanya dapat mengelola akun warga. Jika menambah permission, perbarui `lib/permissions.ts`, lalu jalankan seed untuk membuat record permission dan memberi grant default. Seed menambahkan grant default; ia tidak mencabut grant yang sudah ada atau perubahan permission manual.

## Data dan aturan kas

- Satu baris `Iuran` mewakili satu rumah untuk satu periode. Baris dibuat saat pembayaran diverifikasi; nominal yang tercatat menjadi snapshot tarif periode tersebut.
- Total pemasukan dashboard = seluruh iuran terverifikasi + `PemasukanLain` yang belum dibatalkan.
- Total pengeluaran dashboard hanya menjumlahkan `Pengeluaran` yang belum dibatalkan.
- Saldo = total pemasukan - total pengeluaran.
- Pemasukan/pengeluaran dibatalkan dengan mengisi `dibatalkanAt`, bukan menghapus baris. Transaksi batal tidak dihitung ke saldo, tetapi tetap dapat dilihat untuk audit.
- Bukti pembayaran transfer/QRIS wajib diunggah; bukti tunai opsional. Bukti menerima JPG, PNG, atau WebP hingga 2 MB, disimpan sebagai aset Cloudinary `authenticated`, dan hanya dapat diambil melalui endpoint yang memeriksa permission verifikasi pembayaran.
- Setelah pembayaran diverifikasi, warga satu rumah dan pengurus berizin dapat membuka kwitansi otomatis. Tombol cetak browser dapat digunakan untuk mencetak atau menyimpan kwitansi sebagai PDF.
- Aset logo yang diunggah ke Cloudinary dilacak berdasarkan public ID dan dihapus saat logo diganti atau dihapus. Foto galeri yang diunggah aplikasi dilacak berdasarkan immutable asset ID dan dihapus saat diganti atau record dihapus; URL eksternal tidak dihapus. Bukti pembayaran tetap disimpan jika pengajuan ditolak/dibatalkan agar riwayat audit tidak hilang.
- Perubahan model database dilakukan di `prisma/schema.prisma` dan harus disertai migration SQL baru. Jangan mengedit migration yang sudah diterapkan.

## Galeri dan gambar Google Drive

Form galeri menerima upload ke Cloudinary atau URL HTTP/HTTPS. Upload menerima JPG, PNG, atau WebP hingga 2 MB. Aset yang diunggah lewat aplikasi dilacak memakai immutable asset ID dan dihapus saat gambar diganti atau record galeri dihapus; URL eksternal (termasuk URL Cloudinary yang ditempel manual) tidak disentuh. Link berbagi file gambar Google Drive seperti `/file/d/FILE_ID/view` diubah menjadi URL tampilan gambar saat disimpan. File harus dapat diakses oleh **Siapa saja yang memiliki link**; link folder tidak didukung. Penyajian gambar Drive bergantung pada kebijakan dan kuota Google, jadi URL hosting gambar publik yang stabil lebih disarankan untuk penggunaan jangka panjang.

## Alur perubahan database

Untuk perubahan schema baru di lingkungan development:

```powershell
npx prisma migrate dev --name nama_perubahan --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

Untuk memeriksa atau menerapkan migration:

```powershell
npx prisma migrate status --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
```

Jangan menjalankan `prisma migrate reset` atau perintah reset/hapus data pada database bersama/production. Client hasil generate berada di `generated/prisma`; jangan mengedit file generated secara manual.

## Pemeriksaan sebelum mengirim perubahan

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

Jalankan juga `npx prisma validate --config prisma7.config.ts` jika mengubah schema. Review migration dan pastikan tidak ada rahasia atau data pribadi di commit.

## Struktur kode utama

| Path | Tanggung jawab |
| --- | --- |
| `app/(public)/` | Layout dan halaman publik selain beranda. |
| `app/page.tsx` | Beranda portal warga. |
| `app/dashboard/` | Halaman dashboard dan Server Actions admin. |
| `app/login/` | Tampilan dan proses login. |
| `lib/session.ts` | Session, autentikasi, dan pemeriksaan permission. |
| `lib/permissions.ts` | Katalog permission dan grant default per role. |
| `lib/prisma.ts` | Prisma Client dan koneksi MariaDB/MySQL. |
| `lib/iuran.ts` | Perhitungan tagihan berdasarkan tarif dan riwayat iuran. |
| `lib/profile.ts` | Pembacaan profil situs dengan nilai fallback. |
| `lib/gallery-image-url.ts` | Normalisasi URL gambar Google Drive. |
| `prisma/schema.prisma` | Model dan relasi database. |
| `prisma/migrations/` | Riwayat migration database. |
| `prisma/seed.ts` | Role, permission, profil awal, dan akun Super Admin pertama. |

## Kolaborasi dan maintenance

1. Kerjakan perubahan di branch terpisah dan buat pull request kecil dengan ringkasan serta langkah uji.
2. Untuk fitur yang mengubah data, validasi input dan periksa permission di Server Action, selain membatasi akses halaman.
3. Saat menambah permission, perbarui katalog dan grant default; jalankan seed di database development.
4. Saat mengubah schema, tambahkan migration baru, generate Prisma Client, lalu periksa status migration.
5. Jangan commit `.env`, credential, password, data warga, atau foto privat. Gunakan data contoh untuk screenshot dan review.
6. Untuk upload logo production, atur kredensial Cloudinary di secret manager deployment. Login Google dan streaming CCTV belum diimplementasikan.
