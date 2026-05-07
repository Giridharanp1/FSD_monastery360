const { createClient } = require('@supabase/supabase-js');

// Service-role client for backend operations (bypasses RLS)

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

module.exports = supabase;



