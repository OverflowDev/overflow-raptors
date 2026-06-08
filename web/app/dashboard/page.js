import CodeBlock from "@/components/CodeBlock";
import InviteButton from "@/components/InviteButton";
import PageShell from "@/components/PageShell";
import { getPublicConfig } from "@/lib/config";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  const { inviteUrl } = getPublicConfig();

  return (
    <PageShell>
      <main className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#ffb038]">
          server setup
        </p>
        <h1 className="mb-4 text-5xl font-black tracking-[-0.055em] text-white md:text-7xl">
          Server Owner Dashboard
        </h1>
        <p className="mb-8 max-w-3xl text-lg leading-8 text-zinc-300">
          This launch dashboard keeps setup simple. Install the bot, configure your export role in Discord, then run giveaways from slash commands.
        </p>

        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">Install</h2>
            <p className="mb-5 leading-7 text-zinc-300">Open Discord's server picker and select the server you want to use.</p>
            <InviteButton inviteUrl={inviteUrl} />
          </section>

          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">Configure</h2>
            <p className="mb-4 leading-7 text-zinc-300">Run this after the bot joins:</p>
            <CodeBlock>/settings export-role role:@GiveawayManager</CodeBlock>
          </section>

          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">Launch Giveaway</h2>
            <CodeBlock>/giveaway start prize:"Prize" duration:"1h" winners:1</CodeBlock>
          </section>
        </div>
      </main>
    </PageShell>
  );
}
