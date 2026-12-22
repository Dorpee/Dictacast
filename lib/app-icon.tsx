import { ImageResponse } from "next/og";

/**
 * Home-screen icon: the Dictacast microphone in navy on a full-bleed gold square.
 * The artwork stays inside the central 60% so it survives the rounded/circular
 * masks that iOS and Android apply ("maskable" icons).
 */
export function renderAppIcon(size: number) {
  const art = Math.round(size * 0.6);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#C9A96A" }}>
        <svg width={art} height={art} viewBox="4 4 24 24">
          <rect x="12.5" y="7" width="7" height="12" rx="3.5" fill="#0F1E3D" />
          <path d="M10 15.5a6 6 0 0 0 12 0" fill="none" stroke="#0F1E3D" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 21.5V25M12.5 25h7" fill="none" stroke="#0F1E3D" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M24.5 12.5a5 5 0 0 1 0 6M7.5 12.5a5 5 0 0 0 0 6" fill="none" stroke="#0F1E3D" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
