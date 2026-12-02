-- Permit separate wall and floor products within a single shared choice package.
-- Keep the independent 12-option limit for manually distributed packages.
do $migration$
declare
  body text;
  anchor text;
begin
  body:=pg_get_functiondef('bolig_private.distributed_portal_menu(uuid,uuid,uuid,uuid,bigint)'::regprocedure);
  anchor:=$a$shared and option_count>120 then raise exception 'Tilvalgspakken kan inneholde inntil 120 publiserte tilvalg.'$a$;
  if position(anchor in body)=0 then raise exception 'Missing shared menu publication limit'; end if;
  execute replace(body,anchor,replace(anchor,'120','150'));

  body:=pg_get_functiondef('bolig_private.portal_combine(jsonb,uuid,jsonb)'::regprocedure);
  anchor:='then 120+(select count(distinct';
  if position(anchor in body)=0 then raise exception 'Missing shared menu confirmation limit'; end if;
  execute replace(body,anchor,replace(anchor,'120','150'));
end
$migration$;
