-- TCH CRM · Foto de perfil do contato (Instagram). Arquivo no bucket privado chat-media, em contacts/<id>/photo.
alter table public.contacts add column photo_path text;

create policy chat_media_contact_photo on storage.objects for select to authenticated
  using (bucket_id = 'chat-media' and (storage.foldername(objects.name))[1] = 'contacts'
         and private.can_view_contact(private.try_uuid((storage.foldername(objects.name))[2])));

-- exclusão e anonimização (LGPD) apagam a foto junto com as mídias
create or replace function private.contact_media_paths(p_contact uuid) returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(x.path), '{}') from (
    select mm.storage_path as path from public.message_media mm
    join public.messages m on m.id = mm.message_id join public.conversations v on v.id = m.conversation_id
    where v.contact_id = p_contact and mm.storage_path is not null
    union all
    select c.photo_path from public.contacts c where c.id = p_contact and c.photo_path is not null) x;
$$;

do $$
declare d text;
  function_old text;
begin
  d := pg_get_functiondef('public.lgpd_anonymize_contact(uuid, text)'::regprocedure);
  function_old := 'email = null, city = ''''';
  if position(function_old in d) = 0 then raise exception 'lgpd_anonymize_contact mudou: revise a migração'; end if;
  execute replace(d, function_old, 'photo_path = null, ' || function_old);

  -- ponytail: contato sem foto no perfil é consultado de novo a cada mensagem; marcar a tentativa se o volume crescer.
  d := pg_get_functiondef('public.svc_ingest_message(uuid, jsonb)'::regprocedure);
  function_old := 'id = v_contact and instagram_username is null)';
  if position(function_old in d) = 0 then raise exception 'svc_ingest_message mudou: revise a migração'; end if;
  execute replace(d, function_old, 'id = v_contact and (instagram_username is null or photo_path is null))');
end $$;
