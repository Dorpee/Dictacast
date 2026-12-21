import { CopyButton } from "@/components/CopyButton";
import { StatusBadge } from "@/components/StatusBadge";
import type { Newsletter } from "@/lib/types";

/** Live preview of the newsletter in a sandboxed iframe + "Copy HTML". */
export function NewsletterPreview({ newsletter }: { newsletter: Newsletter | null }) {
  if (!newsletter) return <p className="rounded-2xl bg-mist p-8 text-center text-muted">This month&apos;s newsletter is being written.</p>;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="overflow-hidden rounded-3xl border border-line bg-mist">
        {/* sandbox with no permissions: scripts and forms inside the HTML cannot run */}
        <iframe title={`Newsletter preview: ${newsletter.subject}`} srcDoc={newsletter.content} sandbox="" className="h-[640px] w-full bg-mist" />
      </div>
      <div className="space-y-4">
        <StatusBadge status={newsletter.status} />
        <div>
          <p className="text-sm text-muted">Subject line</p>
          <p className="font-semibold">{newsletter.subject}</p>
        </div>
        <CopyButton text={newsletter.content} label="Copy HTML" className="w-full" />
        <CopyButton text={newsletter.subject} label="Copy subject" className="w-full" />
        <p className="text-sm text-muted">Paste the HTML into Mailchimp, Klaviyo or your patient e-mail tool as a custom code template.</p>
      </div>
    </div>
  );
}
