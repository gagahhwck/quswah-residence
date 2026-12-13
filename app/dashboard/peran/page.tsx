import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PERMISSION_CATALOG } from "@/lib/permissions";
import { requireSuperAdmin } from "@/lib/session";
import { buatPeran, simpanPeran, hapusPeran } from "./actions";

const groups = [...new Set(PERMISSION_CATALOG.map((permission) => permission.kelompok))];

function PermissionCheckboxes({ selected = [] }: { selected?: string[] }) {
  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <fieldset key={group}>
          <legend className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#7b867b]">{group}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {PERMISSION_CATALOG.filter((permission) => permission.kelompok === group).map((permission) => (
              <label key={permission.kode} className="flex items-start gap-2 rounded-xl bg-[#f7f7f2] p-3 text-sm text-[#52645a]">
                <input
                  type="checkbox"
                  name="permission"
                  value={permission.kode}
                  defaultChecked={selected.includes(permission.kode)}
                  className="mt-0.5 size-4 accent-[#1d5743]"
                />
                <span>{permission.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

async function Isi() {
  await requireSuperAdmin();
  const roles = await prisma.role.findMany({
    include: {
      permissions: { select: { kode: true } },
      _count: { select: { users: true } },
    },
    orderBy: { nama: "asc" },
  });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Akun & akses</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Role & permission</h1>
        <p className="mt-2 text-sm text-[#778078]">Permission menentukan menu dan operasi yang dapat digunakan setiap role.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Tambah role</h2>
        <form action={buatPeran} className="mt-5 space-y-5">
          <label className="grid max-w-md gap-2 text-sm font-semibold text-[#354b3e]">
            Nama role (huruf kecil)
            <input name="nama" required pattern="[a-z][a-z0-9_]{1,63}" placeholder="contoh: pengurus_lingkungan" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
          </label>
          <PermissionCheckboxes />
          <button className="rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Buat role</button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Role tersedia ({roles.length})</h2>
        {roles.map((role) => (
          <article key={role.id} className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
            <form action={simpanPeran} className="space-y-5">
              <input type="hidden" name="id" value={role.id} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="grid max-w-md flex-1 gap-2 text-sm font-semibold text-[#354b3e]">
                  Nama role
                  <input
                    name="nama"
                    required
                    readOnly={["super_admin", "admin", "bendahara", "warga"].includes(role.nama)}
                    defaultValue={role.nama}
                    className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal read-only:bg-[#f1f0e8]"
                  />
                </label>
                <span className="rounded-full bg-[#f1f0e8] px-3 py-1.5 text-xs font-semibold text-[#6d766d]">{role._count.users} pengguna</span>
              </div>
              <PermissionCheckboxes
                selected={role.nama === "super_admin"
                  ? PERMISSION_CATALOG.map((permission) => permission.kode)
                  : role.permissions.map((permission) => permission.kode)}
              />
              <div className="flex flex-wrap gap-3">
                <button className="rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Simpan permission</button>
              </div>
            </form>
            {!["super_admin", "admin", "bendahara", "warga"].includes(role.nama) && (
              <form action={hapusPeran} className="mt-3">
                <input type="hidden" name="id" value={role.id} />
                <button disabled={role._count.users > 0} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40">
                  Hapus role
                </button>
                {role._count.users > 0 && <span className="ml-3 text-xs text-[#929990]">Kosongkan pengguna sebelum menghapus.</span>}
              </form>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

export default function Peran() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat role...</p>}><Isi /></Suspense>;
}
