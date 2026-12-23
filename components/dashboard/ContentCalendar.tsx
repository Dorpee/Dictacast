import type { Post } from "@/lib/types";
import { cn, parseDay, toDay } from "@/lib/utils";

/** Month view: each posting day shows a dot colored by status. Jumps to the post card on click. */
export function ContentCalendar({ posts, month }: { posts: Post[]; month: Date }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // weeks start on Monday
  const today = toDay(new Date());
  const byDay = new Map(posts.map((p) => [p.scheduled_date, p]));

  const cells: Array<string | null> = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => toDay(new Date(month.getFullYear(), month.getMonth(), i + 1)))];

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <span key={d} className="py-1">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <span key={`e${i}`} />;
          const post = byDay.get(day);
          const n = parseDay(day).getDate();
          const inner = (
            <>
              <span className={cn("text-xs", day === today && "font-bold text-navy")}>{n}</span>
              {post && <span className={cn("mx-auto mt-1 block h-2 w-2 rounded-full", post.status === "posted" ? "bg-navy" : post.status === "ready" ? "bg-gold" : "bg-line")} />}
            </>
          );
          const base = cn("flex min-h-[48px] flex-col items-center justify-start rounded-xl py-1.5", day === today ? "ring-2 ring-gold" : "", post ? "bg-mist" : "");
          return post ? (
            <a key={day} href={`#post-${post.id}`} className={cn(base, "hover:bg-gold-50")} title={`${post.title} · ${post.status}`}>{inner}</a>
          ) : (
            <span key={day} className={cn(base, "text-muted/60")}>{inner}</span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-navy" />Publicado</span>
        <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-gold" />Listo</span>
        <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-line" />En preparación</span>
      </div>
    </div>
  );
}
