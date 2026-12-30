import Link from "next/link";

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-3 text-xl font-black tracking-tight text-white sm:text-2xl"
    >
      <span className="brand-mark" aria-hidden="true">
        C
      </span>
      El Código Futbolero
    </Link>
  );
}
