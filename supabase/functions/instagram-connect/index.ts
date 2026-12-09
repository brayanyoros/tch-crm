/**
 * "Conectar Instagram" (admin): troca o código do login da Meta pelo token da Página,
 * assina a Página no webhook e grava o canal. A chave secreta e os tokens ficam só no servidor.
 */
import { z } from "npm:zod@3.24.1";
import { requireCaller, rpc } from "../_shared/db.ts";
import { GRAPH_VERSION, graphFetch, toMetaError, MetaApiError } from "../_shared/meta/graph.ts";
import { env, fromDbError, HttpError, json, readJson, serve } from "../_shared/runtime.ts";

const Body = z.object({ code: z.string().min(10).max(2000) });
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;
interface Page { id: string; name: string; access_token?: string; instagram_business_account?: { id: string; username?: string } }

/** A troca de token não usa Bearer: os parâmetros vão no corpo, para a chave não aparecer em URL. */
async function oauth(params: Record<string, string>): Promise<string> {
  const res = await fetch(`${GRAPH}/oauth/access_token`, { method: "POST", body: new URLSearchParams(params), signal: AbortSignal.timeout(20_000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) throw toMetaError(res.status, body);
  return body.access_token as string;
}

serve("instagram-connect", async (req, log) => {
  const caller = await requireCaller(req, ["admin"]);
  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, "invalido", "Dados inválidos.");
  const app = { client_id: env("META_APP_ID"), client_secret: env("META_APP_SECRET") };
  const redirect_uri = `${env("SITE_URL").replace(/\/$/, "")}/configuracoes/canais`;
  try {
    const short = await oauth({ ...app, redirect_uri, code: parsed.data.code });
    const user = await oauth({ ...app, grant_type: "fb_exchange_token", fb_exchange_token: short });
    const { data: pages = [] } = await graphFetch<{ data?: Page[] }>({ url: `${GRAPH}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100`, token: user });
    const found = pages.filter((p) => p.access_token && p.instagram_business_account);
    if (found.length !== 1) {
      throw new HttpError(422, "contas", found.length ? "Escolha só uma Página na janela da Meta e tente de novo." : "Nenhuma Página com conta profissional do Instagram foi autorizada.");
    }
    const page = found[0], ig = page.instagram_business_account!;
    await graphFetch({ url: `${GRAPH}/${page.id}/subscribed_apps?subscribed_fields=messages`, token: page.access_token!, method: "POST" });

    const db = caller.client; // RLS: só admin grava canais
    const { data: old, error } = await db.from("channels").select("id").eq("ig_user_id", ig.id).maybeSingle();
    if (error) throw fromDbError(error);
    const row = { handle: ig.username ? `@${ig.username}` : page.name, page_id: page.id, ig_api: "facebook_login" };
    let id = old?.id as string | undefined;
    if (!id) {
      const created = await db.from("channels").insert({ ...row, type: "instagram", name: page.name, ig_user_id: ig.id, status: "pendente" }).select("id").single();
      if (created.error) throw fromDbError(created.error);
      id = created.data.id as string;
    }
    await rpc(db, "admin_set_channel_token", { p_channel_id: id, p_token: page.access_token });
    const saved = await db.from("channels").update({ ...row, status: "conectado", last_error: null }).eq("id", id);
    if (saved.error) throw fromDbError(saved.error);
    return json(req, 200, { handle: row.handle });
  } catch (e) {
    if (!(e instanceof MetaApiError)) throw e;
    log.warn("Meta recusou a conexão", { code: e.code, status: e.status });
    throw new HttpError(502, "meta", e.message);
  }
});
