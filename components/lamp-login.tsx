"use client";
/* Lamp login — original recreation of the code.xr lamp pattern, Sellink
   blue: pull the cord, the light cone reveals. Decorative + accessible
   toggle (aria-pressed), reduced-motion safe via liquid.css. */
import { useState } from "react";

export function LampLogin() {
  const [on, setOn] = useState(true);
  return (
    <div className={`lamp-wrap${on ? " is-on" : ""}`}>
      <div className="lamp-head" aria-hidden="true" />
      <div className="lamp-cone" aria-hidden="true" />
      <div className="lamp-stand" aria-hidden="true" />
      <div className="lamp-base" aria-hidden="true" />
      <button
        type="button"
        className="lamp-cord"
        aria-pressed={on}
        aria-label={on ? "Éteindre la lampe" : "Allumer la lampe"}
        onClick={() => setOn((v) => !v)}
      >
        <i aria-hidden="true" /><b aria-hidden="true" />
      </button>
      <p className="lamp-hint" aria-hidden="true">{on ? "Tirez la corde" : "Tirez pour allumer"}</p>
    </div>
  );
}
