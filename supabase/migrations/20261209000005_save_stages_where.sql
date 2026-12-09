-- O banco recusa UPDATE sem WHERE (proteção do PostgREST); save_stages tinha dois.
create or replace function public.save_stages(p_stages jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare r record; v_ids uuid[] := '{}'; v_id uuid; v_first uuid; v_last uuid; n int;
begin
  perform private.require_manager();
  n := jsonb_array_length(p_stages);
  if n < 2 then perform private.fail('O funil precisa de pelo menos duas etapas.'); end if;
  for r in select e.value as s, e.ordinality - 1 as pos from jsonb_array_elements(p_stages) with ordinality e loop
    if char_length(btrim(coalesce(r.s ->> 'name', ''))) = 0 then perform private.fail('Dê um nome a cada etapa.'); end if;
    v_id := nullif(r.s ->> 'id', '')::uuid;
    if v_id is not null and exists (select 1 from public.pipeline_stages where id = v_id) then
      update public.pipeline_stages set name = btrim(r.s ->> 'name'), position = r.pos + 1000, chance = coalesce((r.s ->> 'chance')::int, chance) where id = v_id;
    else
      insert into public.pipeline_stages (name, position, chance) values (btrim(r.s ->> 'name'), r.pos + 1000, coalesce((r.s ->> 'chance')::int, 0)) returning id into v_id;
    end if;
    v_ids := v_ids || v_id;
  end loop;
  if exists (select 1 from public.deals where status = 'aberto' and stage_id <> all (v_ids)) then
    perform private.fail('Mova os negócios desta etapa antes de excluí-la.');
  end if;
  v_first := v_ids[1]; v_last := v_ids[n];
  update public.deals set stage_id = v_last where status = 'ganho' and stage_id <> v_last;
  update public.deals set stage_id = v_first where status = 'perdido' and stage_id <> all (v_ids);
  delete from public.pipeline_stages where id <> all (v_ids);
  update public.pipeline_stages set position = position - 1000 where position >= 1000;
  update public.deals d set reached = least(greatest(d.reached, 0), n - 1) where true;
  update public.deals d set reached = greatest(d.reached, private.stage_index(d.stage_id)) where d.status <> 'perdido';
exception when unique_violation then perform private.fail('Há duas etapas com o mesmo nome.');
end $$;
