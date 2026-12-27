"use client";
/* OTP V2 — liquid-fill digit boxes (original recreation of the code.xr
   OTP Verification V2 pattern): auto-advance, paste, backspace, autofill,
   error shake, success state. Wired to real TOTP in Paramètres > Sécurité. */
import { useRef, useState } from "react";
import { Check } from "lucide-react";

export function OtpInput({ value, onChange, state = "idle", autoFocus = false, label }: {
  value: string;
  onChange: (v: string) => void;
  state?: "idle" | "error" | "ok";
  autoFocus?: boolean;
  label: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const [focus, setFocus] = useState(-1);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const set = (next: string) => onChange(next.replace(/\D/g, "").slice(0, 6));
  const onDigit = (i: number, raw: string) => {
    const d = raw.replace(/\D/g, "");
    if (!d) { set(value.slice(0, i) + value.slice(i + 1)); return; }
    const next = (value.slice(0, i) + d + value.slice(i + d.length)).slice(0, 6);
    set(next);
    refs.current[Math.min(5, i + d.length)]?.focus();
  };
  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };
  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (d) { set(d); refs.current[Math.min(5, d.length)]?.focus(); }
  };

  if (state === "ok") {
    return (
      <div className="flex items-center gap-3" role="status">
        <span className="otp-check"><Check size={22} strokeWidth={3} /></span>
        <span className="font-extrabold text-emerald-300">Vérifié avec succès</span>
      </div>
    );
  }
  return (
    <div className={`otp-wrap${state === "error" ? " is-error" : ""}`}>
      <div className="otp-row" role="group" aria-label={label} onPaste={onPaste}>
        {digits.map((d, i) => (
          <span key={i} className={`otp-cell${d ? " is-filled" : ""}${focus === i ? " is-focus" : ""}`}>
            <span className="otp-liquid" aria-hidden="true" />
            <input
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              onChange={(e) => onDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(-1)}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`${label} — chiffre ${i + 1} sur 6`}
              autoFocus={autoFocus && i === 0}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
