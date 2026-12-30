import Link from "next/link";

import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";

export function MessagePage({
  title,
  children,
  actionLabel,
}: {
  title: string;
  children: React.ReactNode;
  actionLabel: string;
}) {
  return (
    <main className="home-surface min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6">
        <Brand />
        <section className="my-auto py-10">
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 mb-8 text-lg leading-7 text-slate-300">
            {children}
          </p>
          <Link
            href="/"
            className={buttonVariants({ variant: "accent", size: "xl" })}
          >
            {actionLabel}
          </Link>
        </section>
      </div>
    </main>
  );
}
