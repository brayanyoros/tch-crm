alter table public.channels
  drop constraint channels_ig_api_check,
  add constraint channels_ig_api_check
    check (ig_api in ('instagram_login', 'facebook_login', 'unified_login'));
