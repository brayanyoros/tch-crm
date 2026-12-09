"use client";
import { useEffect, useState } from "react";
import { EN, EN_RULES } from "@/lib/i18n/en";

const KEY = "tch-lang", ATTRS = ["placeholder", "aria-label", "title"];
/* Conteúdo de cliente nunca é traduzido. */
const SKIP = "[data-no-i18n],textarea,script,style";

function tr(s: string) {
  const k = s.trim();
  if (!k) return s;
  let out = EN[k];
  if (out === undefined) { const r = EN_RULES.find(([re]) => re.test(k)); if (r) out = k.replace(r[0], r[1]); }
  return out === undefined ? s : s.replace(k, () => out);
}
function walk(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement?.closest(SKIP)) return;
    const v = node.nodeValue ?? "", n = tr(v);
    if (n !== v) node.nodeValue = n;
  } else if (node instanceof Element) {
    if (node.closest("[data-no-i18n],script,style")) return;
    for (const a of ATTRS) { const v = node.getAttribute(a); if (v) { const n = tr(v); if (n !== v) node.setAttribute(a, n); } }
    node.childNodes.forEach(walk);
  }
}
/** Português é o padrão. Inglês pelo botão ou por ?lang=en, lembrado neste navegador. */
export function Language() {
  const [en, setEn] = useState<boolean | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("lang");
    try { if (q === "en" || q === "pt") localStorage.setItem(KEY, q); setEn((q ?? localStorage.getItem(KEY)) === "en"); }
    catch { setEn(q === "en"); }
  }, []);
  useEffect(() => {
    if (!en) return;
    document.documentElement.lang = "en";
    walk(document.body);
    const o = new MutationObserver((list) => list.forEach((m) => (m.type === "childList" ? m.addedNodes.forEach(walk) : walk(m.target))));
    o.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    return () => o.disconnect();
  }, [en]);
  if (en === null) return null;
  const toggle = () => {
    try { localStorage.setItem(KEY, en ? "pt" : "en"); } catch {}
    const u = new URL(location.href); u.searchParams.set("lang", en ? "pt" : "en"); location.replace(u);
  };
  return <button type="button" data-no-i18n onClick={toggle} aria-label={en ? "Mudar para português" : "Switch to English"} className="no-print fixed left-1/2 top-1 z-50 -translate-x-1/2 h-7 rounded-ctl border bg-bg px-3 text-[12px] font-semibold text-tx shadow-pop">{en ? "PT" : "EN"}</button>;
}
