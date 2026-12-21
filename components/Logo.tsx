import Link from "next/link";

/** Product wordmark: a gold tooth mark + name. */
export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Dental Content Engine home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#C9A96A" />
        <path d="M9.5 12c0-3 2.8-4.2 6.5-2.4 3.7-1.8 6.5-.6 6.5 2.4 0 3.8-1.8 5.6-2 9.4-.1 1.9-1.9 1.9-2.2.1l-.8-3.6c-.3-1.1-2.7-1.1-3 0l-.8 3.6c-.3 1.8-2.1 1.8-2.2-.1-.2-3.8-2-5.6-2-9.4z" fill="#0F1E3D" />
      </svg>
      <span className={`text-[15px] font-semibold tracking-tight ${light ? "text-white" : "text-navy"}`}>Dental Content Engine</span>
    </Link>
  );
}
