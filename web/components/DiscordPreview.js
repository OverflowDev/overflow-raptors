export default function DiscordPreview() {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/15 bg-[#11111c]/90 shadow-[0_0_60px_rgba(53,217,255,0.16)]">
      <div className="border-b border-white/10 bg-white/5 px-5 py-3 text-sm font-black uppercase text-[#35d9ff]">
        # giveaways
      </div>
      <div className="flex gap-3 p-4 sm:p-5">
        <img
          className="h-9 w-9 flex-none rounded-full border border-white/20 object-cover sm:h-11 sm:w-11"
          src="/assets/crypto-raptors-logo.jpg"
          alt=""
        />
        <div className="min-w-0 flex-1">
          <div className="mb-2 font-black uppercase text-white">Crypto Raptors</div>
          <div className="rounded-lg border border-white/15 bg-black/25 p-3 sm:p-4">
            <div className="mb-2 bg-gradient-to-r from-[#35d9ff] via-[#ff2bd6] to-[#ffb038] bg-clip-text font-black uppercase text-transparent">RAPTORS GIVEAWAY</div>
            <p className="mb-4 text-sm text-zinc-200">
              PRIZE: <strong>Discord Nitro</strong>
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                ["STATUS", "OPEN"],
                ["ENTRIES", "24"],
                ["WINNERS", "1"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-xs font-black text-zinc-300">
                  {label}
                  <br />
                  <strong className="text-white">{value}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap">
            <span className="rounded-md bg-gradient-to-r from-[#35d9ff] to-[#a738ff] px-3 py-2 text-center text-xs font-black text-white">ENTER DRAW</span>
            <span className="rounded-md border border-white/15 bg-white/10 px-3 py-2 text-center text-xs font-black text-white">SET WALLET</span>
            <span className="rounded-md border border-white/15 bg-white/10 px-3 py-2 text-center text-xs font-black text-white">CHECK WALLET</span>
          </div>
        </div>
      </div>
    </div>
  );
}
