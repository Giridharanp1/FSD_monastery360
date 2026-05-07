require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const https = require('https');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const get = (url) => new Promise((resolve) => {
  const mod = url.startsWith('https') ? https : require('http');
  mod.get(url, (res) => {
    let body = '';
    res.on('data', c => body += c);
    res.on('end', () => resolve({ status: res.statusCode, body: body.substring(0, 300) }));
  }).on('error', (e) => resolve({ status: 0, body: e.message }));
});

const run = async () => {
  console.log('\n══════════════════════════════════════════════');
  console.log('  Monastery360 — Full Diagnostic Report');
  console.log('══════════════════════════════════════════════\n');

  // 1. Supabase table checks
  console.log('📦 DATABASE TABLES:');
  const tables = ['users','monasteries','monastery_media','archives','events','reviews','event_bookings'];
  for (const t of tables) {
    const { count, error } = await supabase.from(t).select('*', { count: 'exact', head: true });
    console.log(`  ${error ? '❌' : '✅'} ${t.padEnd(22)} ${error ? error.message : count + ' rows'}`);
  }

  // 2. Data integrity checks
  console.log('\n🔍 DATA INTEGRITY:');

  const { data: monasteries } = await supabase.from('monasteries').select('id, name, latitude, longitude, region, type');
  console.log(`  ✅ Monasteries with coordinates: ${monasteries?.filter(m => m.latitude && m.longitude).length}/${monasteries?.length}`);

  const { data: media } = await supabase.from('monastery_media').select('monastery_id, type, url');
  console.log(`  ✅ Media items: ${media?.length} (images: ${media?.filter(m=>m.type==='image').length}, audio: ${media?.filter(m=>m.type==='audio').length})`);

  const { data: archives } = await supabase.from('archives').select('id, type, file_url');
  const missingUrl = archives?.filter(a => !a.file_url);
  console.log(`  ${missingUrl?.length ? '❌' : '✅'} Archives with file_url: ${archives?.length - (missingUrl?.length||0)}/${archives?.length}`);

  const { data: events } = await supabase.from('events').select('id, title, monastery_id, date');
  const noMonastery = events?.filter(e => !e.monastery_id);
  console.log(`  ${noMonastery?.length ? '❌' : '✅'} Events with monastery_id: ${events?.length - (noMonastery?.length||0)}/${events?.length}`);

  // 3. Auth check
  console.log('\n🔐 AUTH:');
  const { data: authUsers } = await supabase.auth.admin.listUsers();
  const adminAuth = authUsers?.users?.find(u => u.email === 'admin@monastery360.com');
  console.log(`  ${adminAuth ? '✅' : '❌'} Admin auth user: ${adminAuth ? adminAuth.email + ' (confirmed: ' + adminAuth.email_confirmed_at ? 'yes' : 'no' + ')' : 'NOT FOUND'}`);

  const { data: adminProfile } = await supabase.from('users').select('*').eq('email', 'admin@monastery360.com').single();
  console.log(`  ${adminProfile ? '✅' : '❌'} Admin profile in users table: ${adminProfile ? adminProfile.role : 'NOT FOUND'}`);

  // 4. Frontend pages check
  console.log('\n🌐 FRONTEND PAGES (http://localhost:3001):');
  const pages = ['/', '/monasteries', '/map', '/archives', '/events', '/auth/login', '/auth/register', '/admin'];
  for (const p of pages) {
    const r = await get(`http://localhost:3001${p}`);
    const ok = r.status === 200;
    const hasError = r.body.toLowerCase().includes('error') || r.body.toLowerCase().includes('unhandled');
    console.log(`  ${ok ? (hasError ? '⚠️ ' : '✅') : '❌'} ${p.padEnd(20)} HTTP ${r.status}${hasError ? ' (contains error text)' : ''}`);
  }

  // 5. RLS policy check
  console.log('\n🔒 RLS POLICIES (anon access):');
  const anonClient = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  const anonTables = ['monasteries', 'monastery_media', 'archives', 'events', 'reviews'];
  for (const t of anonTables) {
    const { data, error } = await anonClient.from(t).select('*').limit(1);
    console.log(`  ${error ? '❌' : '✅'} anon can read ${t.padEnd(18)} ${error ? '→ ' + error.message : '→ OK'}`);
  }

  console.log('\n══════════════════════════════════════════════');
  console.log('  Diagnostic complete');
  console.log('══════════════════════════════════════════════\n');
};

run().catch(e => console.error('Diagnostic failed:', e.message));
