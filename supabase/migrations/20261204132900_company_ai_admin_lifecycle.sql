-- The connection belongs to the company and survives removal of the admin who set it up.
alter table company_ai_private.integrations
  alter column updated_by drop not null,
  drop constraint integrations_updated_by_fkey,
  add constraint integrations_updated_by_fkey foreign key (updated_by)
    references auth.users(id) on delete set null;
