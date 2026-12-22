/**
 * Where reels live in storage. Shared by the server and the browser editor.
 * Finished reels: {client}/reel/{YYYY-MM}/{raw file name}~{timestamp}.mp4
 * Raw clips:      {client}/video/{raw file name}
 */
const REEL_URL = /^(.*\/)reel\/\d{4}-\d{2}\/(.+)~\d+\.(?:mp4|webm)$/;

/** The raw clip behind a video URL: a finished reel points back to its original upload. */
export function rawClipUrl(videoUrl: string) {
  const m = videoUrl.match(REEL_URL);
  return m ? `${m[1]}video/${m[2]}` : videoUrl;
}
export const isReelUrl = (url: string | null) => Boolean(url && REEL_URL.test(url));
/** Stored file name of the raw clip ("1700000000000-clip.mov"). */
export const rawClipName = (videoUrl: string) => decodeURIComponent(rawClipUrl(videoUrl).split("/").pop() || "clip");
