"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Copies text to the clipboard and confirms for 2 seconds. */
export function CopyButton({ text, label = "Copiar", className }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" onClick={copy} className={cn("btn-ghost btn-sm", className)} aria-live="polite">
      {state === "done" ? "Copiado ✓" : state === "error" ? "No se pudo copiar" : label}
    </button>
  );
}
