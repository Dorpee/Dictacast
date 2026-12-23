"use client";
import { useState } from "react";

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Color input: a swatch picker plus a text box for the hex code. iPhone's color picker
 * has no way to type a code, so the text box is what makes exact brand colors possible.
 */
export function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (hex: string) => void }) {
  const [text, setText] = useState(value.toUpperCase());
  const [shown, setShown] = useState(value);
  // Keep the text box in step when the swatch picker changes the value.
  if (value !== shown) {
    setShown(value);
    setText(value.toUpperCase());
  }

  function type(raw: string) {
    let t = raw.trim().toUpperCase();
    if (t && !t.startsWith("#")) t = `#${t}`;
    setText(t);
    if (HEX.test(t)) onChange(t);
  }

  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex items-center gap-3">
        <input type="color" aria-label={`${label}: selector`} className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-line" value={value} onChange={(e) => onChange(e.target.value)} />
        <input id={id} className="input w-36 font-mono uppercase" value={text} onChange={(e) => type(e.target.value)} placeholder="#8E1846" maxLength={7} autoCapitalize="characters" autoCorrect="off" spellCheck={false} aria-invalid={!HEX.test(text)} />
      </div>
      {!HEX.test(text) && <p className="mt-1 text-xs text-red-600">Usa un código como #8E1846</p>}
    </div>
  );
}
