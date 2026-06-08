import PageShell from "@/components/PageShell";
import { getPublicConfig } from "@/lib/config";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  const { supportEmail } = getPublicConfig();

  return (
    <PageShell>
      <main className="mx-auto w-full max-w-4xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#ff2bd6]">
          data policy
        </p>
        <h1 className="mb-3 text-5xl font-black tracking-[-0.055em] text-white md:text-7xl">Privacy Policy</h1>
        <p className="mb-8 text-sm text-zinc-400">Last updated: June 7, 2026</p>

        {[
          ["Data We Store", "Crypto Raptors stores Discord user IDs, giveaway entries, giveaway winner IDs, server settings, and EVM wallet addresses submitted by users."],
          ["Why We Store It", "We store this data to run giveaways, prevent duplicate entries, let server managers export winner wallet addresses, and remember each server's export role setting."],
          ["Who Can Export Wallets", "Wallet exports are limited to members with the export role configured by that Discord server using /settings export-role."],
          ["User Control", "Users can view, change, or remove their saved wallet address with /wallet view, /wallet set, and /wallet remove."],
        ].map(([title, body]) => (
          <section key={title} className="border-t border-white/15 py-7">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">{title}</h2>
            <p className="leading-8 text-zinc-300">{body}</p>
          </section>
        ))}

        <section className="border-t border-white/15 py-7">
          <h2 className="mb-3 text-2xl font-black tracking-tight text-white">Contact</h2>
          <p className="leading-8 text-zinc-300">
            {supportEmail ? (
              <>
                Contact support at <a className="font-bold text-[#35d9ff] underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
              </>
            ) : (
              "Set SUPPORT_EMAIL in the website environment to show a support contact here."
            )}
          </p>
        </section>
      </main>
    </PageShell>
  );
}
