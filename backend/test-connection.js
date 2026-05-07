require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const tables = ['users', 'monasteries', 'monastery_media', 'archives', 'events', 'reviews', 'event_bookings'];

(async () => {
  console.log('\n🔍 Monastery360 — Supabase Connection Test');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  let allOk = true;
  for (const t of tables) {
    const r = await s.from(t).select('*', { count: 'exact', head: true });
    if (r.error) {
      console.log(`  ❌  ${t.padEnd(20)} → ${r.error.message}`);
      allOk = false;
    } else {
      console.log(`  ✅  ${t.padEnd(20)} → ${r.count} rows`);
    }
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Sample monastery data
  const { data: m } = await s.from('monasteries').select('name, region, popularity').order('popularity', { ascending: false });
  if (m && m.length) {
    console.log('\n📍 Monasteries in database:');
    m.forEach(x => console.log(`     ${x.name} (${x.region}) — popularity: ${x.popularity}`));
  }

  // Sample events
  const { data: e } = await s.from('events').select('title, category, date');
  if (e && e.length) {
    console.log('\n📅 Events in database:');
    e.forEach(x => console.log(`     ${x.title} [${x.category}] — ${new Date(x.date).toDateString()}`));
  }

  // Sample archives
  const { data: a } = await s.from('archives').select('title, type');
  if (a && a.length) {
    console.log('\n📚 Archives in database:');
    a.forEach(x => console.log(`     ${x.title} [${x.type}]`));
  }

  console.log('\n' + (allOk ? '✅ DATABASE FULLY CONNECTED & SEEDED!' : '❌ Some tables missing — re-run schema.sql'));
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
})();
