export default function FlowPreview() {
  const steps = [
    ["01", "Install", "Server owner clicks Add to Discord and chooses a server."],
    ["02", "Configure", "Manager sets the wallet export role once."],
    ["03", "Draw", "Users enter, set wallets, and winners export cleanly."],
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14 md:px-8">
      <p className="mb-4 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-[#ffb038]">
        Discord flow
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map(([number, title, body]) => (
          <article key={title} className="rounded-xl border border-white/15 bg-black/25 p-6">
            <div className="mb-8 bg-gradient-to-r from-[#35d9ff] via-[#ff2bd6] to-[#ffb038] bg-clip-text text-6xl font-black tracking-[-0.08em] text-transparent">
              {number}
            </div>
            <h3 className="mb-3 text-2xl font-black uppercase text-white">{title}</h3>
            <p className="leading-7 text-zinc-300">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

