"use client";

import { useEffect, useState } from "react";

export default function StatusBadge() {
  const [status, setStatus] = useState({ status: "unknown", label: "Checking status" });

  useEffect(() => {
    let alive = true;

    fetch("/api/status")
      .then((response) => response.json())
      .then((data) => {
        if (alive) {
          setStatus(data);
        }
      })
      .catch(() => {
        if (alive) {
          setStatus({ status: "unknown", label: "Status unavailable" });
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  const color = status.status === "online"
    ? "bg-emerald-400"
    : status.status === "offline"
      ? "bg-red-400"
      : "bg-zinc-400";

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.12em] text-white">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {status.label}
    </div>
  );
}

