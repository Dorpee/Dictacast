import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  draft: "bg-mist text-muted",
  ready: "bg-gold-50 text-gold-600",
  posted: "bg-navy text-white",
  sent: "bg-navy text-white",
  active: "bg-emerald-50 text-emerald-700",
  pending_payment: "bg-amber-50 text-amber-700",
  onboarding: "bg-mist text-muted",
  past_due: "bg-red-50 text-red-700",
  canceled: "bg-red-50 text-red-700",
};

const LABELS: Record<string, string> = {
  draft: "En preparación",
  ready: "Listo",
  posted: "Publicado",
  sent: "Enviado",
  active: "Activo",
  pending_payment: "Pago pendiente",
  onboarding: "Configurando",
  past_due: "Pago fallido",
  canceled: "Cancelado",
};

/** Small pill showing a content or account status. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const label = LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", STYLES[status] ?? STYLES.draft, className)}>{label}</span>;
}
