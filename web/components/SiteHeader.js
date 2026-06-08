import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07070c]/85 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] w-full max-w-6xl items-center justify-between gap-5 px-5 py-3 md:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3 font-black uppercase tracking-[-0.04em] text-white">
          <img
            className="h-10 w-10 rounded-lg border border-white/20 object-cover shadow-[0_0_22px_rgba(255,43,214,0.34)]"
            src="/assets/crypto-raptors-logo.jpg"
            alt="Crypto Raptors logo"
          />
          <span className="truncate">Crypto Raptors</span>
        </Link>

        <nav className="flex min-w-0 gap-2 overflow-x-auto text-sm font-black uppercase text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link className="rounded-full border border-white/15 bg-white/5 px-3 py-2 hover:border-[#ff2bd6] hover:text-[#35d9ff]" href="/docs">Docs</Link>
          <Link className="rounded-full border border-white/15 bg-white/5 px-3 py-2 hover:border-[#ff2bd6] hover:text-[#35d9ff]" href="/dashboard">Dashboard</Link>
          <Link className="rounded-full border border-white/15 bg-white/5 px-3 py-2 hover:border-[#ff2bd6] hover:text-[#35d9ff]" href="/support">Support</Link>
          <Link className="rounded-full border border-white/15 bg-white/5 px-3 py-2 hover:border-[#ff2bd6] hover:text-[#35d9ff]" href="/privacy">Privacy</Link>
        </nav>
      </div>
    </header>
  );
}
