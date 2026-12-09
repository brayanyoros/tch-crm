"use client";
import * as T from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

export interface TabDef { id: string; label: string; count?: number }
/** Abas com fio dourado. O conteúdo é de quem chama. */
export function Tabs({ tabs, value, onChange, label, className = "" }: { tabs: TabDef[]; value: string; onChange: (id: string) => void; label: string; className?: string }) {
  return (
    <T.Root value={value} onValueChange={onChange} activationMode="manual">
      <T.List aria-label={label} className={`flex gap-2 overflow-x-auto py-1 ${className}`}>
        {tabs.map((t) => (
          <T.Trigger key={t.id} value={t.id} className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface px-4 text-[13px] text-tx2 outline-offset-2 transition-colors hover:text-tx data-[state=active]:border-inv data-[state=active]:bg-inv data-[state=active]:font-semibold data-[state=active]:text-oninv">
            {t.label}{t.count !== undefined && <span className="tnum t-meta opacity-70">{t.count}</span>}
          </T.Trigger>
        ))}
      </T.List>
    </T.Root>
  );
}
export function Segmented<V extends string>({ options, value, onChange, label }: { options: { value: V; label: ReactNode; aria?: string }[]; value: V; onChange: (v: V) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 rounded-full border bg-surface p-0.5">
      {options.map((o) => <button key={o.value} type="button" aria-label={o.aria} aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] transition-colors ${o.value === value ? "bg-inv font-semibold text-oninv" : "text-tx2 hover:text-tx"}`}>{o.label}</button>)}
    </div>
  );
}
