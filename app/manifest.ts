import type { MetadataRoute } from "next";

/**
 * Web app manifest: lets dentists install MKTZ Barcel on their phone
 * ("Add to Home Screen" / "Install app"). It then opens full screen with its own icon.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MKTZ Barcel",
    short_name: "MKTZ Barcel",
    description: "Your clinic's content, done for you. Record a voice note, get posts, videos and a newsletter.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0B1638",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
