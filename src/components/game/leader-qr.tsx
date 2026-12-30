import Image from "next/image";
import Link from "next/link";
import { ExternalLink, ScanLine, ShieldCheck } from "lucide-react";

export function LeaderQr({ src, openPath }: { src: string; openPath: string }) {
  return (
    <section className="glass-panel relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
      <div className="pointer-events-none absolute -top-20 -right-20 size-44 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="relative grid items-center gap-6 sm:grid-cols-[auto_1fr]">
        <div className="qr-shell mx-auto rounded-2xl bg-white p-2.5">
          <Image
            data-testid="leader-qr"
            src={src}
            width={176}
            height={176}
            unoptimized
            loading="eager"
            alt="QR code for the private leader key"
            className="rounded-xl"
          />
        </div>
        <div className="text-center sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1 text-xs font-bold tracking-widest text-violet-200 uppercase">
            <ShieldCheck className="size-3.5" /> Private access
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Leader key
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">
            Scan with a phone, or open the private key in a separate tab on this
            computer.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <div className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300">
              <ScanLine className="size-4" /> Scan QR
            </div>
            <Link
              href={openPath}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="open-leader-key"
              className="premium-button inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
            >
              Open leader key <ExternalLink className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
