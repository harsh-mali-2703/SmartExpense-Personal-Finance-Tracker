"use client";

import { usePathname } from "next/navigation";

export default function AppBackground() {
  const pathname = usePathname();
  const isAppArea =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/income") ||
    pathname?.startsWith("/expense");

  if (isAppArea) {
    return (
      <div className="fixed inset-0 -z-10 bg-[#05070d] bg-[radial-gradient(circle_at_15%_15%,rgba(124,58,237,0.16),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(59,130,246,0.14),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(168,85,247,0.08),transparent_40%),linear-gradient(to_bottom,rgba(10,14,24,0.72),rgba(4,7,13,0.94))]" />
    );
  }

  return (
    <div className="fixed inset-0 -z-10 h-full w-full bg-[#000000] bg-[radial-gradient(#ffffff33_1px,#00091d_1px)] bg-size-[20px_20px]" />
  );
}
