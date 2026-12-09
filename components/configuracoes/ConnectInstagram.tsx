"use client";
import { useEffect, useState } from "react";
import { connectInstagram } from "@/lib/data/remote";
import { attempt, toast } from "@/store/app";
import { Button } from "@/components/ui";

const APP_ID = "1164563959759523"; // público
/* Configuração do "Login do Facebook para Empresas". Sem ela o botão não aparece. */
const CONFIG_ID = process.env.NEXT_PUBLIC_META_CONFIG_ID ?? "";
const KEY = "tch-ig-state";

/** Leva ao login da Meta e, na volta, conclui a conexão no servidor. */
export function ConnectInstagram() {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search), code = q.get("code"), state = q.get("state");
    const expected = sessionStorage.getItem(KEY);
    if (!expected || state !== expected) return;
    sessionStorage.removeItem(KEY); // código de uso único
    history.replaceState(null, "", location.pathname);
    if (!code) return toast("Conexão cancelada na Meta.", { alert: true });
    setBusy(true);
    void attempt(connectInstagram(code), "Instagram conectado").finally(() => setBusy(false));
  }, []);
  if (!CONFIG_ID) return null;
  const start = () => {
    if (!confirm("Conectar pela Meta substitui o token atual do canal do Instagram. Continuar?")) return;
    const state = crypto.randomUUID();
    sessionStorage.setItem(KEY, state);
    const q = new URLSearchParams({ client_id: APP_ID, config_id: CONFIG_ID, redirect_uri: `${location.origin}/configuracoes/canais`, response_type: "code", override_default_response_type: "true", state });
    location.assign(`https://www.facebook.com/v23.0/dialog/oauth?${q}`);
  };
  return <Button size="sm" disabled={busy} onClick={start}>{busy ? "Conectando…" : "Conectar Instagram"}</Button>;
}
