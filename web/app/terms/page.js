import PageShell from "@/components/PageShell";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  const sections = [
    ["Use Of The Bot", "Crypto Raptors is provided for Discord communities to run giveaways, collect wallet addresses, and export winner data. Server owners are responsible for how they use exported data."],
    ["Giveaway Responsibility", "Server owners and managers are responsible for prize delivery, eligibility rules, and any legal or community requirements for their giveaways."],
    ["Wallet Data", "Users should only submit wallets they control. Server managers with the configured export role can export winner wallet data."],
    ["Availability", "The bot may be unavailable during maintenance, hosting issues, Discord outages, or deployment changes."],
    ["Abuse", "Servers using the bot for spam, scams, impersonation, or harmful activity may be blocked from using the service."],
  ];

  return (
    <PageShell>
      <main className="mx-auto w-full max-w-4xl px-5 py-12 md:px-8 md:py-16">
        <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#ffb038]">
          legal
        </p>
        <h1 className="mb-3 text-5xl font-black tracking-[-0.055em] text-white md:text-7xl">Terms of Service</h1>
        <p className="mb-8 text-sm text-zinc-400">Last updated: June 8, 2026</p>
        {sections.map(([title, body]) => (
          <section key={title} className="border-t border-white/15 py-7">
            <h2 className="mb-3 text-2xl font-black tracking-tight text-white">{title}</h2>
            <p className="leading-8 text-zinc-300">{body}</p>
          </section>
        ))}
      </main>
    </PageShell>
  );
}
