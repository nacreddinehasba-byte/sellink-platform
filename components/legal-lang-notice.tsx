"use client";

// Bandeau affiché sur les documents légaux quand la langue choisie n'est pas le français.
// Isolé dans un îlot client : les pages légales restent rendues côté serveur (SEO).

import { Languages } from "lucide-react";
import { useLocale } from "@/components/ui";
import { t } from "@/lib/i18n";

export function LegalLangNotice() {
  const { loc } = useLocale();
  if (loc === "fr") return null;
  return (
    <p className="mt-3 inline-flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900">
      <Languages size={14} className="shrink-0 mt-0.5" />
      {t(loc, "legal.frOnly")}
    </p>
  );
}
