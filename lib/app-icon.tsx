import { ImageResponse } from "next/og";

/**
 * Home-screen icon: the "El Rayo" mark (coral/grana split, white lightning Z) full-bleed.
 * The bolt stays inside the central 60% so it survives the rounded/circular
 * masks that iOS and Android apply ("maskable" icons).
 */
export function renderAppIcon(size: number) {
  const art = Math.round(size * 0.6);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(90deg, #F18F72 50%, #8E1846 50%)" }}>
        <svg width={art} height={art} viewBox="40 46 116 120">
          <path d="M46 52H150L84 118H128L60 160L96 124H50L112 64H46Z" fill="#FFFFFF" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
