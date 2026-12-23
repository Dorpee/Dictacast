"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { StatusBadge } from "@/components/StatusBadge";
import type { ContentStatus, Post } from "@/lib/types";
import { cn, formatDay } from "@/lib/utils";

const FILTERS: Array<{ id: "all" | ContentStatus; label: string }> = [
  { id: "all", label: "Todas" },
  { id: "ready", label: "Listas" },
  { id: "draft", label: "En preparación" },
  { id: "posted", label: "Publicadas" },
];

/** The month's posts as cards: image, caption, hashtags, best time, Download / Copy / Mark as posted. */
export function PostGrid({ posts }: { posts: Post[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const shown = filter === "all" ? posts : posts.filter((p) => p.status === filter);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar publicaciones">
        {FILTERS.map((f) => {
          const count = f.id === "all" ? posts.length : posts.filter((p) => p.status === f.id).length;
          return (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={cn("min-h-[40px] rounded-full border px-4 text-sm font-medium", filter === f.id ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-navy")}>
              {f.label} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className="rounded-2xl bg-mist p-8 text-center text-muted">Todavía no hay publicaciones aquí.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const fullCaption = `${post.caption}\n\n${post.hashtags.join(" ")}`.trim();
  const fileName = `${post.scheduled_date}-${post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  async function toggleposted() {
    setSaving(true);
    await fetch(`/api/posts/${post.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: post.status === "posted" ? "ready" : "posted" }) });
    setSaving(false);
    router.refresh();
  }

  return (
    <article id={`post-${post.id}`} className="card flex scroll-mt-24 flex-col overflow-hidden">
      <div className="relative aspect-[4/5] bg-mist">
        {post.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image_url} alt={post.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">Diseño en preparación</div>
        )}
        <StatusBadge status={post.status} className="absolute right-3 top-3 shadow" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-muted">
          {formatDay(post.scheduled_date)} · Mejor hora {post.best_time ?? "—"}
          {post.category && <> · {post.category}</>}
        </p>
        <h3 className="mt-1.5 text-lg font-semibold leading-snug">{post.title}</h3>
        <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-navy/80">{post.caption}</p>
        <p className="mt-3 text-xs leading-relaxed text-gold-600">{post.hashtags.join(" ")}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {post.image_url && <a href={post.image_url} download={fileName} className="btn-primary btn-sm">Descargar</a>}
          <CopyButton text={fullCaption} label="Copiar texto" />
          {post.status !== "draft" && (
            <button type="button" className="btn-ghost btn-sm" onClick={toggleposted} disabled={saving}>
              {post.status === "posted" ? "Desmarcar" : "Marcar como publicada"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
