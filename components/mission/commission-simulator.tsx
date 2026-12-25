"use client";
import { useState } from "react";
import { fmtMAD } from "@/lib/store";

// Îlot client : simulateur de commission (le reste de la fiche est rendu serveur).
export function CommissionSimulator({ defaultAmount = 10000 }: { defaultAmount?: number }) {
  const [amount, setAmount] = useState(defaultAmount);
  return (
    <div className="mt-5 rounded-2xl bg-[#0A1128] text-white p-5">
      <label htmlFor="sim" className="text-xs font-extrabold uppercase tracking-wider text-blue-200">Simulateur — montant de la vente</label>
      <div className="flex flex-wrap items-center gap-4 mt-3">
        <input id="sim" type="range" min={1000} max={100000} step={500} value={amount}
          onChange={e => setAmount(Number(e.target.value))} className="flex-1 min-w-40 accent-emerald-400"
          aria-valuetext={fmtMAD(amount)} />
        <output htmlFor="sim" className="text-lg font-extrabold tabular-nums">{fmtMAD(amount)}</output>
      </div>
      <div className="grid grid-cols-3 gap-3 mt-4 text-center">
        <div><p className="text-[11px] font-bold uppercase text-blue-200">Agent 7 %</p><p className="font-extrabold text-emerald-300">{fmtMAD(amount * 0.07)}</p></div>
        <div><p className="text-[11px] font-bold uppercase text-blue-200">Sellink 3 %</p><p className="font-extrabold text-blue-200">{fmtMAD(amount * 0.03)}</p></div>
        <div><p className="text-[11px] font-bold uppercase text-blue-200">Total 10 %</p><p className="font-extrabold text-white">{fmtMAD(amount * 0.1)}</p></div>
      </div>
    </div>
  );
}
