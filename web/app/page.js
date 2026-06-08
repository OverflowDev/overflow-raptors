import CodeBlock from "@/components/CodeBlock";
import DiscordPreview from "@/components/DiscordPreview";
import FAQ from "@/components/FAQ";
import FlowPreview from "@/components/FlowPreview";
import InviteButton from "@/components/InviteButton";
import PageShell from "@/components/PageShell";
import StatusBadge from "@/components/StatusBadge";
import { getPublicConfig } from "@/lib/config";

export default function HomePage() {
  const { inviteUrl } = getPublicConfig();

  return (
    <PageShell>
      <main>
        <section className="mx-auto grid min-h-[calc(100svh-76px)] w-full max-w-7xl items-center gap-8 px-5 py-8 md:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)] md:px-8 lg:gap-12 lg:py-10">
          <div className="max-w-2xl">
            <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[0.68rem] font-black uppercase tracking-[0.14em] text-[#35d9ff] sm:text-xs">
              Discord raffles / wallet exports
            </p>
            <div className="mb-5">
              <StatusBadge />
            </div>
            <h1 className="mb-5 max-w-[760px] text-balance text-[clamp(3.1rem,6.2vw,6.4rem)] font-black uppercase leading-[0.86] tracking-[-0.065em] text-white">
              Draw winners. Export wallets.
            </h1>
            <p className="max-w-xl border-l-4 border-[#ff2bd6] bg-white/5 pl-4 text-pretty text-base font-semibold leading-7 text-zinc-200 lg:text-lg lg:leading-8">
              Crypto Raptors gives Discord servers a sharper raffle system: wallet capture, role-locked exports, seeded draws, and backup winners.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <InviteButton inviteUrl={inviteUrl} />
              <a className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/15 bg-white/10 px-5 text-center font-black uppercase text-white transition hover:border-[#35d9ff] sm:w-auto" href="/docs">
                Read Setup Docs
              </a>
            </div>
            <p className="mt-4 text-sm text-zinc-400">
              {inviteUrl
                ? "Discord will ask the server owner which server to add the bot to."
                : "Set CLIENT_ID in the web environment to enable the invite button."}
            </p>
          </div>

          <div className="w-full md:justify-self-end">
            <DiscordPreview />
          </div>
        </section>

        <FlowPreview />

        <section className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8">
            <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#ffb038]">
            Server owner flow
          </p>
          <h2 className="mb-6 text-balance text-4xl font-black uppercase tracking-[-0.055em] text-white md:text-5xl">
            Built to feel different
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Native install", "Server owners use Discord's server picker. The website handles the invite URL."],
              ["Seeded draw", "Entrants are deduped and ranked with a crypto seed while keeping the public result clean."],
              ["Backups included", "The bot stores backup winners for rerolls and cleaner prize fulfillment."],
            ].map(([title, body]) => (
              <article key={title} className="rounded-xl border border-white/15 bg-white/10 p-6 transition hover:border-[#ff2bd6] hover:bg-white/[0.14]">
                <h3 className="mb-2 font-black uppercase text-white">{title}</h3>
                <p className="font-semibold leading-7 text-zinc-300">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <FAQ />

        <section className="mx-auto w-full max-w-6xl px-5 pb-16 md:px-8">
          <div className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black uppercase tracking-tight text-white">First server command</h2>
            <CodeBlock>/settings export-role role:@GiveawayManager</CodeBlock>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 pb-20 md:px-8">
          <div className="rounded-2xl border border-white/15 bg-gradient-to-r from-[#35d9ff]/20 via-[#ff2bd6]/20 to-[#ffb038]/20 p-8 text-center">
            <h2 className="mx-auto mb-4 max-w-3xl text-4xl font-black uppercase tracking-[-0.055em] text-white md:text-6xl">
              Ready for your server?
            </h2>
            <p className="mx-auto mb-6 max-w-2xl text-zinc-300">
              Add Crypto Raptors, set your export role, and run your first wallet-ready giveaway in minutes.
            </p>
            <InviteButton inviteUrl={inviteUrl} />
          </div>
        </section>
      </main>
    </PageShell>
  );
}
