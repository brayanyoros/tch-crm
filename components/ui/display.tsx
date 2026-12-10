"use client";
import { useId, type CSSProperties, type ReactNode } from "react";
import { CloudOff } from "lucide-react";
import type { ChannelType, TagColor, User } from "@/lib/data/types";
import { initials } from "@/lib/format";
import { stageColor } from "@/lib/stages";
import type { Query } from "@/lib/useQuery";
import { Button } from "./button";

export const tagVar = (c: TagColor) => ({ "--tg": `var(--tag-${c})` }) as CSSProperties;
export function Tag({ name, color, className = "" }: { name: string; color: TagColor; className?: string }) {
  return <span style={tagVar(color)} className={`tag t-meta inline-flex max-w-full items-center gap-1.5 rounded-tag px-1.5 py-0.5 ${className}`}><span className="tag-dot size-1.5 shrink-0 rounded-full" /><span className="truncate">{name}</span></span>;
}
export function Avatar({ user, size = 24 }: { user: Pick<User, "name" | "avatar" | "photo"> | null; size?: number }) {
  const s = { width: size, height: size, fontSize: Math.max(9, size * 0.38) };
  if (!user) return <span title="Sem responsável" style={s} className="inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-line3 text-tx2">–</span>;
  // eslint-disable-next-line @next/next/no-img-element
  if (user.photo) return <img src={user.photo} alt={user.name} title={user.name} style={s} className="shrink-0 rounded-full object-cover" />;
  return <span title={user.name} style={{ ...s, ...tagVar(user.avatar) }} className="tint inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold">{initials(user.name)}</span>;
}
/** Foto do contato ou, sem foto, iniciais neutras. */
export const Initials = ({ name, photo, size = 36 }: { name: string; photo?: string; size?: number }) => photo
  // eslint-disable-next-line @next/next/no-img-element
  ? <img src={photo} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  : <span aria-hidden style={{ width: size, height: size, fontSize: size * 0.34 }} className="inline-flex shrink-0 items-center justify-center rounded-full bg-sel font-semibold text-tx3">{initials(name)}</span>;
export function ChannelIcon({ type, size = 14 }: { type: ChannelType; size?: number }) {
  const id = `ig${useId().replace(/[^\w-]/g, "")}`; // id do degradê por instância: vários ícones na mesma tela
  return type === "whatsapp"
    ? <svg width={size} height={size} viewBox="0 0 24 24" fill="#25D366" role="img" className="shrink-0" aria-label="WhatsApp"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.82 14.08c-.25.7-1.43 1.34-1.97 1.42-.5.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.6-.37.8-.37h.57c.18 0 .43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.08.12.08.7-.17 1.4z" /></svg>
    : <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={`url(#${id})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" role="img" className="shrink-0" aria-label="Instagram">
        <defs><linearGradient id={id} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FEDA75" /><stop offset=".25" stopColor="#FA7E1E" /><stop offset=".5" stopColor="#D62976" /><stop offset=".75" stopColor="#962FBF" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>;
}
export const CHANNEL: Record<ChannelType, string> = { whatsapp: "WhatsApp", instagram: "Instagram" };
export const Badge = ({ n, label }: { n: number; label?: string }) => n > 0 ? <span aria-label={label ?? String(n)} className="tnum inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-alert px-1 text-[10.5px] font-semibold text-onalert">{n}</span> : null;
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="t-meta font-sans text-tx2">{children}</kbd>;
export const Pill = ({ children }: { children: ReactNode }) => <span className="t-meta inline-flex items-center whitespace-nowrap rounded-full border border-line px-2 py-0.5 text-tx3">{children}</span>;
export type Tone = "line3" | "alert" | "gold" | "positive" | "warning" | "info";
export const Dot = ({ tone = "line3" }: { tone?: Tone }) => <span aria-hidden className={`inline-block size-1.5 shrink-0 rounded-full ${{ line3: "bg-line3", alert: "bg-alert", gold: "bg-gold", positive: "bg-positive", warning: "bg-warning", info: "bg-info" }[tone]}`} />;
/** Etapa: ponto na cor da etapa e texto normal. */
export const StagePill = ({ id, index, name }: { id: string; index: number; name: string }) => <span className="t-meta inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-2 py-0.5 text-tx3"><span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: stageColor(id, index) }} />{name}</span>;
export const Skeleton = ({ className = "" }: { className?: string }) => <div aria-hidden className={`skeleton ${className}`} />;
export const RowsSkeleton = ({ rows = 8, className = "h-11" }: { rows?: number; className?: string }) => <div role="status" aria-label="Carregando" className="flex flex-col gap-px">{Array.from({ length: rows }, (_, i) => <div key={i} className={`flex items-center gap-4 border-b px-4 ${className}`}><Skeleton className="h-3 w-1/4" /><Skeleton className="h-3 w-1/6" /><Skeleton className="h-3 w-1/5" /><Skeleton className="ml-auto h-3 w-16" /></div>)}</div>;
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center"><p className="t-block">{title}</p>{text && <p className="t-sec max-w-sm">{text}</p>}{action && <div className="mt-2">{action}</div>}</div>;
}
export function ErrorState({ retry }: { retry: () => void }) {
  return <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center"><CloudOff size={20} strokeWidth={1.5} className="text-alert" aria-hidden /><p className="t-block">Não foi possível carregar</p><p className="t-sec">Verifique a conexão. Nada do que você fez foi perdido.</p><Button className="mt-2" onClick={retry}>Tentar de novo</Button></div>;
}
/** Carregando → erro → conteúdo. */
export function Loaded<T>({ q, skeleton, children }: { q: Query<T>; skeleton?: ReactNode; children: (data: T) => ReactNode }) {
  if (q.error) return <ErrorState retry={q.retry} />;
  if (q.data === undefined) return <>{skeleton ?? <RowsSkeleton />}</>;
  return <>{children(q.data)}</>;
}
export const Section = ({ title, aside, children, className = "", card }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string; card?: boolean }) => <section className={`min-w-0 ${card ? "rounded-card border bg-surface p-5" : ""} ${className}`}><header className="mb-3 flex min-h-7 items-center gap-2 border-b pb-2"><h2 className="t-block">{title}</h2>{aside && <div className="ml-auto flex items-center gap-2">{aside}</div>}</header>{children}</section>;
export const Row = ({ label, children }: { label: string; children: ReactNode }) => <div className="flex items-baseline justify-between gap-4 py-1"><span className="t-sec shrink-0">{label}</span><span className="min-w-0 text-right">{children}</span></div>;
