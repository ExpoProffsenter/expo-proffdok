do $$
declare
  definition text := pg_get_functiondef('public.bolig_project_resident_documents(uuid,uuid,text,uuid,text,text)'::regprocedure);
begin
  if strpos(definition, 'not between 8 and 6990508') = 0
    or strpos(definition, 'octet_length(bytes)>5242880') = 0 then
    raise exception 'Uventet versjon av fellesdokumentfunksjonen.';
  end if;

  -- The base64 limit covers 4 * ceil(10485760 / 3) encoded characters.
  definition := replace(definition, 'not between 8 and 6990508', 'not between 8 and 13981016');
  definition := replace(definition, 'octet_length(bytes)>5242880', 'octet_length(bytes)>10485760');
  execute replace(definition, 'på inntil 5 MB', 'på inntil 10 MB');
end $$;

notify pgrst, 'reload schema';
