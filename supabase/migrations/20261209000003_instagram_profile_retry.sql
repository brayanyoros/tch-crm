-- TCH CRM · Instagram: tenta de novo o nome/@ enquanto o contato estiver sem usuário (antes só na criação).
-- Fica de fora o eco (mensagem da própria loja), cujo remetente não é o cliente.
do $$
declare d text := pg_get_functiondef('public.svc_ingest_message(uuid, jsonb)'::regprocedure);
  old text := '''needs_profile'', ch.type = ''instagram'' and v_new_contact and v_name is null)';
begin
  if position(old in d) = 0 then raise exception 'svc_ingest_message mudou: revise a migração'; end if;
  execute replace(d, old, '''needs_profile'', ch.type = ''instagram'' and not coalesce((p ->> ''is_echo'')::boolean, false) and exists (select 1 from public.contacts where id = v_contact and instagram_username is null))');
end $$;
