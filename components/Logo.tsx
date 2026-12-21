import Link from "next/link";

/** Dictacast wordmark: a gold disc with a microphone and sound waves (voice in, content out). */
export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Dictacast home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#C9A96A" />
        {/* microphone */}
        <rect x="12.5" y="7" width="7" height="12" rx="3.5" fill="#0F1E3D" />
        <path d="M10 15.5a6 6 0 0 0 12 0" fill="none" stroke="#0F1E3D" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M16 21.5V25M12.5 25h7" stroke="#0F1E3D" strokeWidth="1.8" strokeLinecap="round" />
        {/* sound waves */}
        <path d="M24.5 12.5a5 5 0 0 1 0 6M7.5 12.5a5 5 0 0 0 0 6" fill="none" stroke="#0F1E3D" strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
      </svg>
      <span className={`text-[16px] font-semibold tracking-tight ${light ? "text-white" : "text-navy"}`}>Dictacast</span>
    </Link>
  );
}
