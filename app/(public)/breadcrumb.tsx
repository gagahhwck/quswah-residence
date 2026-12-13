import Link from "next/link";

export default function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-[#738076]">
      <Link href="/" className="transition-colors hover:text-[#1d5743]">Beranda</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page" className="font-semibold text-[#244b3d]">{current}</span>
    </nav>
  );
}
