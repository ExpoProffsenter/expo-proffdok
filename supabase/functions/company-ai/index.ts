import { createClient } from 'npm:@supabase/supabase-js@2.45.0';
import { handleCompanyAi } from '../_shared/company-ai.mjs';

const env = (name: string) => Deno.env.get(name) || '';
const auth = { persistSession: false, autoRefreshToken: false };

Deno.serve((request) => handleCompanyAi(request, {
  fetch,
  userClient: (authorization: string) => createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    auth, global: { headers: { Authorization: authorization } },
  }),
  adminClient: () => createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth }),
}));
