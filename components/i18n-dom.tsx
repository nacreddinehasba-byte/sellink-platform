"use client";
import { useEffect } from "react";
import { useLocale } from "@/components/ui";
import dictJson from "@/lib/i18n-dict.json";

// Whole-page translation layer: page bodies were hardcoded in French while the
// language switch only translated keyed strings (audit 2026-12-26, ~1063 FR
// strings). This walks rendered text nodes + common attributes and swaps exact
// French strings for their EN/AR equivalents from lib/i18n-dict.json, watching
// for dynamic content (dashboards, toasts, modals). Originals are kept in
// WeakMaps so switching back to French restores the exact source text.
const DICT = dictJson as unknown as Record<string, [string, string]>;
const ATTRS = ["placeholder", "title", "aria-label", "alt"] as const;

function lookup(fr: string, loc: "en" | "ar"): string | null {
  const hit = DICT[fr];
  if (hit) return loc === "en" ? hit[0] : hit[1];
  // Tolerate trailing punctuation differences between source and render.
  const m = fr.match(/^(.*?)([.:!?…]+)$/);
  if (m && DICT[m[1]]) {
    const v = loc === "en" ? DICT[m[1]][0] : DICT[m[1]][1];
    return /[.:!?…]$/.test(v) ? v : v + m[2];
  }
  return null;
}

export function I18nDom() {
  const { loc } = useLocale();
  useEffect(() => {
    const origText = new WeakMap<Text, string>();
    const origAttr = new WeakMap<Element, Record<string, string>>();
    let applying = false;

    const translateText = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || ["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA"].includes(parent.tagName)) return;
      if (!origText.has(node)) origText.set(node, node.nodeValue ?? "");
      let orig = origText.get(node) ?? "";
      // React re-rendered this node with a different (keyed) string: adopt it
      // as the new original instead of restoring the stale French text.
      const cur = node.nodeValue ?? "";
      if (cur !== orig) {
        const trPrev = loc === "fr" ? null : lookup(orig.trim().replace(/\s+/g, " "), loc);
        const expected = trPrev ? orig.replace(orig.trim(), trPrev) : orig;
        if (cur !== expected) { origText.set(node, cur); orig = cur; }
      }
      const trimmed = orig.trim();
      if (!trimmed) return;
      if (loc === "fr") {
        if (node.nodeValue !== orig) node.nodeValue = orig;
        return;
      }
      const tr = lookup(trimmed.replace(/\s+/g, " "), loc);
      if (tr) {
        const next = orig.replace(trimmed, tr);
        if (node.nodeValue !== next) node.nodeValue = next;
      } else if (node.nodeValue !== orig) {
        node.nodeValue = orig;
      }
    };

    const translateEl = (el: Element) => {
      for (const a of ATTRS) {
        const cur = el.getAttribute(a);
        if (cur == null) continue;
        let store = origAttr.get(el);
        if (!store) { store = {}; origAttr.set(el, store); }
        if (!(a in store)) store[a] = cur;
        const orig = store[a];
        if (loc === "fr") { if (cur !== orig) el.setAttribute(a, orig); continue; }
        const tr = lookup(orig.trim().replace(/\s+/g, " "), loc);
        const next = tr ?? orig;
        if (cur !== next) el.setAttribute(a, next);
      }
      if (el instanceof HTMLInputElement && (el.type === "submit" || el.type === "button")) {
        let store = origAttr.get(el);
        if (!store) { store = {}; origAttr.set(el, store); }
        if (!("value" in store)) store.value = el.value;
        const orig = store.value;
        const tr = loc === "fr" ? null : lookup(orig.trim(), loc);
        const next = tr ?? orig;
        if (el.value !== next) el.value = next;
      }
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) { translateText(root as Text); return; }
      if (root.nodeType !== Node.ELEMENT_NODE && root !== document.body) return;
      const el = root as Element;
      if (el.tagName && ["SCRIPT", "STYLE"].includes(el.tagName)) return;
      translateEl(el);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        if (n.nodeType === Node.TEXT_NODE) translateText(n as Text);
        else translateEl(n as Element);
      }
    };

    const apply = () => {
      if (applying) return;
      applying = true;
      try { walk(document.body); } finally { applying = false; }
    };
    apply();
    const obs = new MutationObserver((muts) => {
      if (applying) return;
      applying = true;
      try {
        for (const m of muts) {
          if (m.type === "characterData") translateText(m.target as Text);
          else if (m.type === "attributes") translateEl(m.target as Element);
          else m.addedNodes.forEach((n) => walk(n));
        }
      } finally { applying = false; }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    return () => obs.disconnect();
  }, [loc]);
  return null;
}
