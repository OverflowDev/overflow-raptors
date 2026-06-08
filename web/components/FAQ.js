export default function FAQ() {
  const items = [
    [
      "Which message ID do I export with?",
      "Use the main giveaway message ID: the original post with Enter Draw, Set Wallet, and Check Wallet buttons. Do not use the winner announcement reply.",
    ],
    [
      "Can users change wallet?",
      "Yes. Users can run /wallet set again or click Set Wallet on a giveaway. The latest saved EVM wallet is used for exports.",
    ],
    [
      "Who can export wallets?",
      "Only members with the role configured by /settings export-role can export winner wallet CSV files.",
    ],
    [
      "How are winners picked?",
      "Entrants are deduped, ranked with a secure seeded draw, and backups are stored. If winner_must_have_wallet is enabled, users without wallets are skipped for backup winners.",
    ],
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8">
      <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#35d9ff]">
        FAQ
      </p>
      <h2 className="mb-6 text-4xl font-black uppercase tracking-[-0.055em] text-white md:text-5xl">
        Server owners ask this first.
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(([question, answer]) => (
          <article key={question} className="rounded-xl border border-white/15 bg-white/10 p-6">
            <h3 className="mb-3 font-black uppercase text-white">{question}</h3>
            <p className="leading-7 text-zinc-300">{answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

