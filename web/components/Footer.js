import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 py-7 text-center text-sm text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4">
        <span>Crypto Raptors</span>
        <Link className="hover:text-[#35d9ff]" href="/privacy">Privacy Policy</Link>
        <Link className="hover:text-[#35d9ff]" href="/terms">Terms</Link>
        <Link className="hover:text-[#35d9ff]" href="/support">Support</Link>
        <Link className="hover:text-[#35d9ff]" href="/docs">Docs</Link>
      </div>
    </footer>
  );
}
