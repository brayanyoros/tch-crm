import { changed, db, ensure, me, newId, wait } from "../db";
import { can } from "../../permissions";
import type { Role, User } from "../types";
import { REMOTE } from "../../supabase/client";
import * as R from "../remote";

export async function listUsers() { if (!REMOTE) await wait(); return db.users.map((u) => ({ ...u })); }
export async function login(email: string, password: string): Promise<User> {
  if (REMOTE) return R.signIn(email, password);
  await wait();
  const u = db.users.find((x) => x.email === email.trim().toLowerCase() && x.active);
  if (!u || password.length < 4) throw new Error("E-mail ou senha não conferem.");
  return { ...u };
}
/** Sempre responde igual, exista ou não a conta. */
export async function requestPasswordLink(email: string) { if (REMOTE) return R.requestPasswordLink(email); void email; await wait(); }
export async function setPassword(password: string): Promise<User> {
  if (REMOTE) return R.setPassword(password);
  await wait(); return { ...me() };
}
export async function mustChangePassword() { return REMOTE ? R.mustChangePassword() : false; }
export async function setTempPassword(id: string, password: string) {
  if (REMOTE) { ensure("users"); return R.setTempPassword(id, password); }
  await wait(); ensure("users");
}
export const getUserSync = (id: string) => db.users.find((u) => u.id === id && u.active) ?? null;
export async function updateProfile(patch: Partial<Pick<User, "name" | "photo" | "notify">>) { if (REMOTE) return R.updateProfile(patch); await wait(); Object.assign(me(), patch); changed(); }
export async function inviteUser(email: string, role: Role) {
  if (REMOTE) { ensure("users"); return R.inviteUser(email, role); }
  await wait(); ensure("users");
  if (db.users.some((u) => u.email === email)) throw new Error("Este e-mail já faz parte da equipe.");
  db.users.push({ id: newId("u"), name: email.split("@")[0], email, role, title: "Convite enviado", avatar: "neutro", active: true, notify: { mensagens: true, tarefas: true, resumo: false } });
  changed();
}
export async function updateUser(id: string, patch: Partial<Pick<User, "role" | "active">>) {
  if (REMOTE) { ensure("users"); return R.updateUser(id, patch); }
  await wait(); ensure("users");
  if (id === me().id) throw new Error("Você não pode alterar o próprio acesso.");
  Object.assign(db.users.find((u) => u.id === id)!, patch); changed();
}
/** Quem pode ser responsável por atendimento (qualquer usuário ativo), visível para quem está logado. */
export async function listSellers() { if (!REMOTE) await wait(); const u = me(); return db.users.filter((x) => x.active && (can(u, "insights.team") || x.id === u.id)).map((x) => ({ ...x })); }
