import PageShell from "@/components/PageShell";
import { getPublicConfig } from "@/lib/config";

export const metadata = {
  title: "Support",
};

export default function SupportPage() {
  const { supportEmail } = getPublicConfig();

  return (
    <PageShell>
      <main className="mx-auto w-full max-w-4xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#35d9ff]">
          help desk
        </p>
        <h1 className="mb-4 text-5xl font-black tracking-[-0.055em] text-white md:text-7xl">Support</h1>
        <p className="mb-8 max-w-2xl text-lg leading-8 text-zinc-300">
          Need help installing the bot, configuring export roles, or understanding winner exports?
        </p>
        <section className="rounded-xl border border-white/15 bg-white/10 p-6">
          <h2 className="mb-3 text-2xl font-black text-white">Contact</h2>
          <p className="leading-8 text-zinc-300">
            {supportEmail ? (
              <>
                Email <a className="font-bold text-[#35d9ff] underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
              </>
            ) : (
              "Set SUPPORT_EMAIL in the website environment to show your support contact here."
            )}
          </p>
        </section>
      </main>
</PageShell>
  );
}
