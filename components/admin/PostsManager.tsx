"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api-client";
import type { ContentStatus, Post } from "@/lib/types";
import { formatDay } from "@/lib/utils";
import type { ClinicPhoto } from "@/lib/photos";
import { FileDrop } from "./FileDrop";
import { type DesignBrand, PostDesigner } from "./PostDesigner";

/** All posts of a clinic: quick status changes, full editing, image upload, add and delete. */
export function PostsManager({ clientId, posts, photos, brand }: { clientId: string; posts: Post[]; photos: ClinicPhoto[]; brand: DesignBrand }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const markAllReady = () => run(() => Promise.all(posts.filter((p) => p.status === "draft").map((p) => api(`/api/admin/posts/${p.id}`, "PATCH", { status: "ready" }))));
  const add = () => run(async () => {
    const { post } = await api<{ post: Post }>("/api/admin/posts", "POST", { clientId, title: "New post" });
    setOpen(post.id);
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className="btn-primary btn-sm" onClick={add}>Add post</button>
        <button type="button" className="btn-ghost btn-sm" onClick={markAllReady} disabled={!posts.some((p) => p.status === "draft")}>Mark all drafts as ready</button>
      </div>
      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <ul className="card divide-y divide-line">
        {posts.map((p) => (
          <li key={p.id} className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              {p.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" className="aspect-[4/5] w-12 rounded-md object-cover" />
              ) : <span className="aspect-[4/5] w-12 rounded-md bg-mist" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.title}</p>
                <p className="text-xs text-muted">{formatDay(p.scheduled_date)} · {p.best_time}</p>
              </div>
              <StatusBadge status={p.status} />
              <label className="sr-only" htmlFor={`st-${p.id}`}>Status</label>
              <select id={`st-${p.id}`} className="input w-auto py-1.5 text-sm" value={p.status} onChange={(e) => run(() => api(`/api/admin/posts/${p.id}`, "PATCH", { status: e.target.value as ContentStatus }))}>
                <option value="draft">Draft</option><option value="ready">Ready</option><option value="posted">Posted</option>
              </select>
              <button type="button" className="btn-ghost btn-sm" onClick={() => setOpen(open === p.id ? null : p.id)} aria-expanded={open === p.id}>{open === p.id ? "Close" : "Edit"}</button>
            </div>
            {open === p.id && <PostEditor post={p} clientId={clientId} photos={photos} brand={brand} onDone={() => { setOpen(null); router.refresh(); }} />}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PostEditor({ post, clientId, photos, brand, onDone }: { post: Post; clientId: string; photos: ClinicPhoto[]; brand: DesignBrand; onDone: () => void }) {
  const [f, setF] = useState({
    title: post.title,
    caption: post.caption,
    hashtags: post.hashtags.join(" "),
    scheduled_date: post.scheduled_date,
    best_time: post.best_time ?? "",
    category: post.category ?? "",
    image_url: post.image_url,
    engagement_score: post.engagement_score?.toString() ?? "",
  });
  const [msg, setMsg] = useState("");
  const [designing, setDesigning] = useState(false);
  const set = (k: keyof typeof f, v: string | null) => setF((x) => ({ ...x, [k]: v }));

  async function save() {
    setMsg("Saving…");
    try {
      await api(`/api/admin/posts/${post.id}`, "PATCH", f);
      onDone();
    } catch (e) {
      setMsg((e as Error).message);
    }
  }
  async function remove() {
    await api(`/api/admin/posts/${post.id}`, "DELETE");
    onDone();
  }

  const id = (k: string) => `${k}-${post.id}`;
  return (
    <div className="mt-4 grid gap-4 rounded-2xl bg-mist p-4 md:grid-cols-2">
      <div><label className="label" htmlFor={id("t")}>Title on image</label><input id={id("t")} className="input" value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
      <div><label className="label" htmlFor={id("c")}>Category</label><input id={id("c")} className="input" value={f.category} onChange={(e) => set("category", e.target.value)} /></div>
      <div className="md:col-span-2"><label className="label" htmlFor={id("cap")}>Caption</label><textarea id={id("cap")} rows={6} className="input" value={f.caption} onChange={(e) => set("caption", e.target.value)} /></div>
      <div className="md:col-span-2"><label className="label" htmlFor={id("h")}>Hashtags</label><input id={id("h")} className="input" value={f.hashtags} onChange={(e) => set("hashtags", e.target.value)} /></div>
      <div><label className="label" htmlFor={id("d")}>Date</label><input id={id("d")} type="date" className="input" value={f.scheduled_date} onChange={(e) => set("scheduled_date", e.target.value)} /></div>
      <div><label className="label" htmlFor={id("bt")}>Best time to post</label><input id={id("bt")} className="input" value={f.best_time} onChange={(e) => set("best_time", e.target.value)} placeholder="11:00 AM" /></div>
      <div>
        <span className="label">Image</span>
        <div className="flex flex-wrap items-center gap-2">
          {f.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.image_url} alt="" className="aspect-[4/5] w-14 rounded-md object-cover" />
          )}
          <button type="button" className="btn-gold btn-sm" onClick={() => setDesigning((d) => !d)} aria-expanded={designing}>{designing ? "Cerrar diseño" : "Diseñar"}</button>
        </div>
        <div className="mt-2"><FileDrop purpose="post_image" clientId={clientId} accept={{ "image/*": [] }} label={f.image_url ? "Or replace with your own image" : "Or drop your own image"} onUploaded={(url) => url && set("image_url", url)} /></div>
      </div>
      {designing && (
        <PostDesigner clientId={clientId} title={f.title} category={f.category} photos={photos} brand={brand}
          onSaved={(url) => { set("image_url", url); setDesigning(false); setMsg("Diseño listo. Pulsa Save post para guardarlo."); }} />
      )}
      <div><label className="label" htmlFor={id("e")}>Engagement (after posting)</label><input id={id("e")} type="number" min={0} className="input" value={f.engagement_score} onChange={(e) => set("engagement_score", e.target.value)} placeholder="Likes + comments + saves" /></div>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button type="button" className="btn-primary btn-sm" onClick={save}>Save post</button>
        <button type="button" className="btn-ghost btn-sm text-red-600" onClick={remove}>Delete</button>
        <span className="text-sm text-muted">{msg}</span>
      </div>
    </div>
  );
}
