import { StatusBadge } from "@/components/StatusBadge";
import type { Video } from "@/lib/types";

/** Short video: thumbnail, title, script and download. */
export function VideoCard({ video }: { video: Video }) {
  return (
    <article className="card flex flex-col overflow-hidden sm:flex-row">
      <div className="relative aspect-[9/16] w-full shrink-0 bg-navy sm:w-40">
        {video.thumbnail_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={video.thumbnail_url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
        )}
        {video.duration_seconds && <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">0:{String(video.duration_seconds).padStart(2, "0")}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug">{video.title}</h3>
          <StatusBadge status={video.status} />
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-medium text-gold-600">Script</summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-navy/80">{video.script}</p>
        </details>
        <div className="mt-auto pt-5">
          {video.video_url ? (
            <a href={video.video_url} download className="btn-primary btn-sm">Download video</a>
          ) : (
            <span className="text-sm text-muted">{video.status === "draft" ? "Being edited. Available soon." : "Video file will appear here."}</span>
          )}
        </div>
      </div>
    </article>
  );
}
