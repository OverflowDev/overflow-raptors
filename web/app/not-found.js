import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-5 py-12">
      <h1 className="mb-4 text-5xl font-black tracking-[-0.055em] text-white">Page Not Found</h1>
      <p className="mb-8 text-zinc-300">This page does not exist.</p>
      <Link className="inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-gradient-to-r from-[#35d9ff] via-[#a738ff] to-[#ffb038] px-5 font-extrabold text-white" href="/">
        Back Home
      </Link>
    </main>
  );
}
