import CodeBlock from "@/components/CodeBlock";
import InviteButton from "@/components/InviteButton";
import PageShell from "@/components/PageShell";
import { getPublicConfig } from "@/lib/config";

export const metadata = {
  title: "Docs",
};

export default function DocsPage() {
  const { inviteUrl } = getPublicConfig();

  return (
    <PageShell>
      <main className="mx-auto w-full max-w-5xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#35d9ff]">
          install guide
        </p>
        <h1 className="mb-4 text-5xl font-black tracking-[-0.055em] text-white md:text-7xl">Setup Docs</h1>
        <p className="mb-8 max-w-2xl text-lg leading-8 text-zinc-300">
          Install the bot, choose the export role, and run your first wallet-ready giveaway.
        </p>

        <div className="space-y-4">
          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">1. Add The Bot</h2>
            <p className="mb-5 leading-7 text-zinc-300">
              Click the invite button and Discord will show the servers where you have permission to add apps.
            </p>
            <InviteButton inviteUrl={inviteUrl} />
          </section>

          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">2. Choose Export Role</h2>
            <p className="mb-4 leading-7 text-zinc-300">Only this role can export winner wallet addresses.</p>
            <CodeBlock>/settings export-role role:@GiveawayManager</CodeBlock>
          </section>

          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">3. Start A Giveaway</h2>
            <CodeBlock>/giveaway start prize:"Discord Nitro" duration:"1h" winners:1</CodeBlock>
          </section>

          <section className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">4. Export Winners</h2>
            <p className="mb-4 leading-7 text-zinc-300">After the giveaway ends, copy the main giveaway message ID and run:</p>
            <CodeBlock>/giveaway export message_id:"123456789012345678"</CodeBlock>
          </section>
        </div>
      </main>
    </PageShell>
  );
}
