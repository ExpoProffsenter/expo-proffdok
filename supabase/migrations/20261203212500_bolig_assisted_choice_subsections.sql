-- An authorized assistant may add one named child under a section of this dwelling.
do $migration$
declare body text; anchor text;
begin
  body:=pg_get_functiondef('bolig_private.add_shop_unit_choice(bolig_private.resident_portals,uuid,uuid,jsonb)'::regprocedure);
  anchor:=$old$  if not (bolig_private.assisted_choice_sections(portal) ? section)
  then raise exception 'Velg et publisert tilvalgsavsnitt du har tilgang til.' using errcode='22023';end if;
$old$;
  if strpos(body,anchor)=0 then raise exception 'Missing assistance section authorization';end if;
  execute replace(body,anchor,$new$  if not (bolig_private.assisted_choice_sections(portal) ? section) then
    if payload->'new_shop_subsection' is distinct from 'true'::jsonb
      or section !~ '^[^/[:cntrl:]]+ / [^/[:cntrl:]]{2,100}$'
      or split_part(section,' / ',1)='Øvrige tilvalg'
      or split_part(section,' / ',2)<>regexp_replace(trim(split_part(section,' / ',2)),'[[:space:]]+',' ','g')
      or not exists (
        select 1 from jsonb_array_elements_text(bolig_private.assisted_choice_sections(portal)) allowed
        where split_part(allowed,' / ',1)=split_part(section,' / ',1)
      )
    then raise exception 'Velg et publisert hovedavsnitt og gi underavsnittet et gyldig navn.' using errcode='22023';end if;
  end if;
$new$);
end $migration$;
