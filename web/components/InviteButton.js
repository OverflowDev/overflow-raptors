export default function InviteButton({ inviteUrl, secondary = false }) {
  const label = inviteUrl ? "Add to Discord" : "Invite Not Configured";

  return (
    <a
      className={[
        "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/15 px-5 text-center font-black uppercase shadow-[0_0_28px_rgba(255,43,214,0.2)] transition hover:-translate-y-0.5 sm:w-auto",
        secondary
          ? "bg-white/10 text-white hover:border-[#35d9ff]"
          : "bg-gradient-to-r from-[#35d9ff] via-[#a738ff] to-[#ffb038] text-white",
        !inviteUrl ? "pointer-events-none opacity-60" : "",
      ].join(" ")}
      href={inviteUrl || undefined}
      aria-disabled={!inviteUrl}
    >
      {label}
    </a>
  );
}
