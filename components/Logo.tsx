import Link from "next/link";

/** "El Rayo" mark: split blau/grana tile with a gold lightning Z. Shared by the logo and app icons. */
export function RayoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <rect width="200" height="200" rx="44" fill="#0E3A8C" />
      <path d="M100 0H156A44 44 0 0 1 200 44V156A44 44 0 0 1 156 200H100Z" fill="#8E1846" />
      <path d="M46 52H150L84 118H128L60 160L96 124H50L112 64H46Z" fill="#F2B705" />
    </svg>
  );
}

/** MKTZ Barcel logo: the Rayo mark with the MKTZ / BARCEL wordmark. */
export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="MKTZ Barcel home">
      <RayoMark size={34} />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[17px] font-black tracking-tight ${light ? "text-white" : "text-navy"}`}>MKTZ</span>
        <span className={`mt-1 text-[9px] font-bold tracking-[0.42em] ${light ? "text-gold" : "text-grana"}`}>BARCEL</span>
      </span>
    </Link>
  );
}
