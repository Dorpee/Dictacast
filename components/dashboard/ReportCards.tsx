import { PLAN } from "@/lib/env";
import type { Post, Video } from "@/lib/types";

/** Monthly report: delivery counts, engagement estimate and top post. */
export function ReportCards({ posts, videos }: { posts: Post[]; videos: Video[] }) {
  const delivered = posts.filter((p) => p.status !== "draft").length;
  const videosDelivered = videos.filter((v) => v.status !== "draft").length;
  const posted = posts.filter((p) => p.status === "posted" && p.engagement_score != null);
  const engagement = posted.reduce((s, p) => s + (p.engagement_score ?? 0), 0);
  const top = [...posted].sort((a, b) => (b.engagement_score ?? 0) - (a.engagement_score ?? 0))[0];
  const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

  const stats = [
    { label: "Posts delivered", value: `${delivered} / 12` },
    { label: "Videos delivered", value: `${videosDelivered} / ${PLAN.deliverables.videos}` },
    { label: "Engagement estimate", value: posted.length ? fmt(engagement) : "—", hint: "Likes, comments and saves on published posts" },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="card p-6">
          <p className="text-sm text-muted">{s.label}</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight">{s.value}</p>
          {s.hint && <p className="mt-2 text-xs text-muted">{s.hint}</p>}
        </div>
      ))}
      <div className="card flex gap-4 bg-navy p-6 text-white">
        {top?.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={top.image_url} alt="" className="aspect-[4/5] w-16 shrink-0 rounded-lg object-cover" />
        )}
        <div>
          <p className="text-sm text-white/70">Top performing post</p>
          <p className="mt-1 font-semibold leading-snug">{top ? top.title : "After your first posts go live"}</p>
          {top && <p className="mt-1 text-sm text-gold">{fmt(top.engagement_score ?? 0)} engagements</p>}
        </div>
      </div>
    </div>
  );
}
