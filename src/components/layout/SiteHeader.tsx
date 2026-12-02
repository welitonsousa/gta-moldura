import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-display text-2xl tracking-wide uppercase">
          {siteConfig.name}
        </Link>
        <Link href="/#molduras" className="text-sm font-semibold text-white/70 hover:text-white">
          Molduras
        </Link>
      </div>
    </header>
  );
}
