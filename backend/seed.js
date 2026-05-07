require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const commons = (fileName, width = 1200) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

const monasteryImages = {
  rumtek: [
    commons('Rumtek Monastery, Sikkim.jpg'),
    commons('Entrance of Rumtek Monastery, Sikkim.jpg'),
  ],
  pemayangtse: [
    commons('Pemayangtse Monastery Sikkim India.jpg'),
    commons('Pemayangtse Monastery, Pelling, West Sikkim 13.jpg'),
  ],
  tashiding: [commons('Tashiding Monastery, West Sikkim 01.jpg')],
  enchey: [commons('Enchey monastery.jpg')],
  ralang: [commons('Ralang monastery sikkim.jpg')],
  yumthang: [commons('Yumthang Valley sikkim.jpg')],
  dubdi: [commons('Dubdi Monastery.jpg')],
  phodong: [commons('Phodong Monastery.JPG')],
  labrang: [commons('Labrang Monastery Sikkim.jpg')],
  sangachoeling: [commons('Sanga Choeling Monastery.jpg')],
  phensang: [commons('Phensang Monastery.jpg')],
  lachen: [commons('Lachen Monastery.jpg')],
};

const archiveImages = {
  thangka: commons('Pemayangtse Monastery Art Work.jpg'),
  manuscript: commons('Pemayangtse Monastery Window.jpg'),
  mural: commons('Pemayangtse Monastery Art Work.jpg'),
};

const eventImages = {
  festival: commons('Cham Dance.jpg'),
  ceremony: commons('Tashiding Monastery, West Sikkim 01.jpg'),
  workshop: commons('Enchey monastery.jpg'),
};

const seed = async () => {
  console.log('🌱 Seeding Supabase database...');

  // ── Clean existing data ──────────────────────────────────
  await supabase.from('event_bookings').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('reviews').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('archives').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('monastery_media').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('monasteries').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✓ Cleared existing data');

  // ── Create admin user via Supabase Auth ──────────────────
  const { data: existingUser } = await supabase.auth.admin.listUsers();
  const adminExists = existingUser?.users?.find(u => u.email === 'admin@monastery360.com');

  let adminId;
  if (adminExists) {
    adminId = adminExists.id;
    console.log('✓ Admin auth user already exists');
  } else {
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: 'admin@monastery360.com',
      password: 'admin123',
      email_confirm: true,
    });
    if (authError) { console.error('Auth error:', authError.message); process.exit(1); }
    adminId = authUser.user.id;
    console.log('✓ Admin auth user created');
  }

  // Upsert admin profile
  await supabase.from('users').upsert({ id: adminId, name: 'Admin', email: 'admin@monastery360.com', role: 'admin' });
  console.log('✓ Admin profile upserted');

  // ── Insert Monasteries ───────────────────────────────────
  const { data: monasteries, error: mErr } = await supabase
    .from('monasteries')
    .insert([
      {
        name: 'Rumtek Monastery',
        description: 'One of the largest monasteries in Sikkim, seat of the Karma Kagyu lineage.',
        history: 'Built in the 1960s by the 16th Karmapa, Rumtek is a replica of the Tsurphu Monastery in Tibet.',
        architecture: 'Traditional Tibetan architecture with golden roof and intricate murals.',
        region: 'East', address: 'Rumtek, East Sikkim',
        latitude: 27.3516, longitude: 88.5922,
        tags: ['Karma Kagyu', 'Tibetan', 'Heritage'],
        type: 'Tibetan', popularity: 95, established: '1960s', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Gangtok City', distance: '24 km' }],
      },
      {
        name: 'Pemayangtse Monastery',
        description: 'One of the oldest and most important monasteries in Sikkim, belonging to the Nyingma order.',
        history: 'Founded in 1705, Pemayangtse means "Perfect Sublime Lotus".',
        architecture: 'Three-storied structure with remarkable wooden sculptures and thangka paintings.',
        region: 'West', address: 'Pelling, West Sikkim',
        latitude: 27.3167, longitude: 88.2167,
        tags: ['Nyingma', 'Ancient', 'Heritage', 'UNESCO'],
        type: 'Buddhist', popularity: 88, established: '1705', entry_fee: '₹20',
        nearby_attractions: [{ name: 'Kanchenjunga View', distance: '2 km' }, { name: 'Rabdentse Ruins', distance: '3 km' }],
      },
      {
        name: 'Tashiding Monastery',
        description: 'Considered the most sacred monastery in Sikkim, situated on a hill between two rivers.',
        history: 'Founded in 1717, it houses the sacred Bumchu vessel.',
        architecture: 'Hilltop monastery with chortens and prayer flags.',
        region: 'West', address: 'Tashiding, West Sikkim',
        latitude: 27.2833, longitude: 88.2167,
        tags: ['Sacred', 'Nyingma', 'Bumchu'],
        type: 'Buddhist', popularity: 75, established: '1717', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Pemayangtse', distance: '15 km' }],
      },
      {
        name: 'Enchey Monastery',
        description: 'A 200-year-old monastery perched on a spur above Gangtok.',
        history: 'Built in 1909, Enchey means "solitary temple".',
        architecture: 'Cruciform design with traditional Sikkimese architecture.',
        region: 'Gangtok', address: 'Enchey Hill, Gangtok',
        latitude: 27.3389, longitude: 88.6065,
        tags: ['Gangtok', 'Nyingma', 'Urban'],
        type: 'Sikkimese', popularity: 82, established: '1909', entry_fee: 'Free',
        nearby_attractions: [{ name: 'MG Marg', distance: '3 km' }, { name: 'Flower Exhibition Centre', distance: '1 km' }],
      },
      {
        name: 'Ralang Monastery',
        description: 'A beautiful monastery in South Sikkim known for its Kagyu lineage teachings.',
        history: 'The old monastery dates to 1768; the new one was built in 1995.',
        architecture: 'Modern Tibetan architecture with elaborate murals.',
        region: 'South', address: 'Ralang, South Sikkim',
        latitude: 27.2167, longitude: 88.4167,
        tags: ['Kagyu', 'South Sikkim', 'Peaceful'],
        type: 'Tibetan', popularity: 60, established: '1768', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Ravangla', distance: '10 km' }],
      },
      {
        name: 'Yumthang Valley Monastery',
        description: 'A serene monastery in the Valley of Flowers in North Sikkim.',
        history: 'Ancient monastery serving the remote communities of North Sikkim.',
        architecture: 'Simple mountain monastery with colorful prayer flags.',
        region: 'North', address: 'Yumthang, North Sikkim',
        latitude: 27.8167, longitude: 88.7167,
        tags: ['North Sikkim', 'Remote', 'Valley'],
        type: 'Buddhist', popularity: 55, established: '18th century', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Yumthang Valley', distance: '0.5 km' }, { name: 'Zero Point', distance: '25 km' }],
      },
      {
        name: 'Dubdi Monastery',
        description: 'A historic hilltop monastery near Yuksom, often regarded as one of the oldest monasteries in Sikkim.',
        history: 'Established in 1701 by Lhatsun Namkha Jigme, Dubdi is closely tied to the founding history of the former Kingdom of Sikkim.',
        architecture: 'Compact Tibetan-style monastery reached by a forested uphill walk, with painted interiors and a quiet heritage setting.',
        region: 'West', address: 'Yuksom, West Sikkim',
        latitude: 27.366459, longitude: 88.230143,
        tags: ['Nyingma', 'Oldest', 'Yuksom', 'Heritage'],
        type: 'Buddhist', popularity: 78, established: '1701', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Norbugang Coronation Throne', distance: '3 km' }, { name: 'Kathok Lake', distance: '2 km' }],
      },
      {
        name: 'Phodong Monastery',
        description: 'A major Karma Kagyu monastery in North Sikkim, known for murals, monastic life, and annual cham dances.',
        history: 'Built in the 18th century under Chogyal Gyurmed Namgyal and later reconstructed, Phodong remains one of Sikkim’s important monasteries.',
        architecture: 'Large monastery complex with traditional Tibetan features, prayer halls, murals, and a spacious hillside setting.',
        region: 'North', address: 'Phodong, North Sikkim',
        latitude: 27.4, longitude: 88.5667,
        tags: ['Karma Kagyu', 'Murals', 'Cham Dance'],
        type: 'Tibetan', popularity: 80, established: '1740', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Labrang Monastery', distance: '2 km' }, { name: 'Mangan', distance: '36 km' }],
      },
      {
        name: 'Labrang Monastery',
        description: 'A peaceful Nyingma monastery near Phodong, surrounded by forested hills and known for its traditional structure.',
        history: 'Constructed in the 19th century by Gyalshe Rigzing Chempa, Labrang was built in memory of Latsun Chembo.',
        architecture: 'Distinctive wooden structure with traditional monastery form, reinforced after earthquake damage while retaining its heritage character.',
        region: 'North', address: 'Phodong, North Sikkim',
        latitude: 27.4181, longitude: 88.5794,
        tags: ['Nyingma', 'Forest', 'Heritage'],
        type: 'Buddhist', popularity: 67, established: '1844', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Phodong Monastery', distance: '2 km' }, { name: 'Tumlong Palace Ruins', distance: 'Nearby' }],
      },
      {
        name: 'Sangachoeling Monastery',
        description: 'A revered monastery above Pelling, valued for its old lineage, panoramic setting, and quiet pilgrimage atmosphere.',
        history: 'Founded in the late 17th century, Sangachoeling is among the earliest monastic sites in Sikkim.',
        architecture: 'Hilltop monastery with traditional prayer halls and sweeping views over the Pelling landscape.',
        region: 'West', address: 'Pelling, West Sikkim',
        latitude: 27.316, longitude: 88.226,
        tags: ['Pelling', 'Ancient', 'Pilgrimage'],
        type: 'Buddhist', popularity: 73, established: '1697', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Pemayangtse Monastery', distance: '4 km' }, { name: 'Pelling Skywalk', distance: 'Nearby' }],
      },
      {
        name: 'Phensang Monastery',
        description: 'A Nyingma monastery north of Gangtok, known for its scenic surroundings and traditional annual religious dances.',
        history: 'Originally established in the early 18th century and rebuilt after fire damage, Phensang continues an active monastic tradition.',
        architecture: 'Traditional monastery architecture with prayer halls set against a quiet hillside landscape.',
        region: 'North', address: 'Phensang, North Sikkim',
        latitude: 27.392, longitude: 88.585,
        tags: ['Nyingma', 'Cham Dance', 'Hillside'],
        type: 'Sikkimese', popularity: 66, established: '1721', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Kabi Lungchok', distance: 'Nearby' }, { name: 'Gangtok', distance: '27 km' }],
      },
      {
        name: 'Lachen Monastery',
        description: 'A North Sikkim monastery serving the mountain community of Lachen, with views of high Himalayan terrain.',
        history: 'The monastery is an important spiritual centre for Lachen and nearby high-altitude villages.',
        architecture: 'Colorful mountain monastery with prayer flags, murals, and traditional Tibetan Buddhist ornamentation.',
        region: 'North', address: 'Lachen, North Sikkim',
        latitude: 27.716, longitude: 88.557,
        tags: ['North Sikkim', 'Mountain', 'Remote'],
        type: 'Tibetan', popularity: 62, established: '19th century', entry_fee: 'Free',
        nearby_attractions: [{ name: 'Gurudongmar Lake Route', distance: 'Nearby' }, { name: 'Lachen Village', distance: '0.5 km' }],
      },
    ])
    .select();

  if (mErr) { console.error('Monastery insert error:', mErr.message); process.exit(1); }
  console.log(`✓ Inserted ${monasteries.length} monasteries`);

  // ── Insert Media ─────────────────────────────────────────
  const mediaRows = [
    ...monasteryImages.rumtek.map(url => ({ monastery_id: monasteries[0].id, type: 'image', url })),
    ...monasteryImages.pemayangtse.map(url => ({ monastery_id: monasteries[1].id, type: 'image', url })),
    ...monasteryImages.tashiding.map(url => ({ monastery_id: monasteries[2].id, type: 'image', url })),
    ...monasteryImages.enchey.map(url => ({ monastery_id: monasteries[3].id, type: 'image', url })),
    ...monasteryImages.ralang.map(url => ({ monastery_id: monasteries[4].id, type: 'image', url })),
    ...monasteryImages.yumthang.map(url => ({ monastery_id: monasteries[5].id, type: 'image', url })),
    ...monasteryImages.dubdi.map(url => ({ monastery_id: monasteries[6].id, type: 'image', url })),
    ...monasteryImages.phodong.map(url => ({ monastery_id: monasteries[7].id, type: 'image', url })),
    ...monasteryImages.labrang.map(url => ({ monastery_id: monasteries[8].id, type: 'image', url })),
    ...monasteryImages.sangachoeling.map(url => ({ monastery_id: monasteries[9].id, type: 'image', url })),
    ...monasteryImages.phensang.map(url => ({ monastery_id: monasteries[10].id, type: 'image', url })),
    ...monasteryImages.lachen.map(url => ({ monastery_id: monasteries[11].id, type: 'image', url })),
  ];
  await supabase.from('monastery_media').insert(mediaRows);
  console.log('✓ Inserted monastery media');

  // ── Insert Archives ──────────────────────────────────────
  await supabase.from('archives').insert([
    { title: 'Ancient Thangka Painting - Wheel of Life', type: 'image', file_url: archiveImages.thangka, description: 'A 17th century thangka depicting the Buddhist Wheel of Life from Pemayangtse.', monastery_id: monasteries[1].id, tags: ['thangka', 'painting', '17th century'], year: '1680' },
    { title: 'Rumtek Monastery Manuscript', type: 'manuscript', file_url: archiveImages.manuscript, description: 'Ancient Tibetan manuscript on Buddhist philosophy.', monastery_id: monasteries[0].id, tags: ['manuscript', 'tibetan', 'philosophy'], year: '1750' },
    { title: 'Mural - Guru Rinpoche', type: 'mural', file_url: archiveImages.mural, description: 'Wall mural depicting Guru Rinpoche (Padmasambhava) at Tashiding.', monastery_id: monasteries[2].id, tags: ['mural', 'guru rinpoche', 'sacred'], year: '1717' },
    { title: 'Enchey Monastery Historical Document', type: 'pdf', file_url: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf', description: 'Historical records of Enchey Monastery establishment.', monastery_id: monasteries[3].id, tags: ['document', 'history', 'gangtok'], year: '1909' },
  ]);
  console.log('✓ Inserted archives');

  // ── Insert Events ────────────────────────────────────────
  await supabase.from('events').insert([
    { title: 'Losar Festival 2027', description: 'Tibetan New Year celebration with traditional dances, rituals, and cultural programs at Rumtek Monastery.', date: '2027-02-09T00:00:00Z', end_date: '2027-02-11T00:00:00Z', monastery_id: monasteries[0].id, booking_limit: 500, category: 'Festival', is_free: true, image: eventImages.festival },
    { title: 'Bumchu Festival 2027', description: 'The sacred water ceremony at Tashiding Monastery. The water level in the sacred vessel predicts the year ahead.', date: '2027-03-22T00:00:00Z', monastery_id: monasteries[2].id, booking_limit: 200, category: 'Ceremony', is_free: true, image: eventImages.ceremony },
    { title: 'Cham Dance Performance 2026', description: 'Traditional masked dance performance at Pemayangtse Monastery during Pang Lhabsol festival.', date: '2026-08-20T00:00:00Z', monastery_id: monasteries[1].id, booking_limit: 300, category: 'Festival', is_free: false, price: 100, image: eventImages.festival },
    { title: 'Meditation Workshop 2026', description: 'A 3-day guided meditation retreat at Enchey Monastery for beginners and advanced practitioners.', date: '2026-09-10T00:00:00Z', end_date: '2026-09-12T00:00:00Z', monastery_id: monasteries[3].id, booking_limit: 50, category: 'Workshop', is_free: false, price: 500, image: eventImages.workshop },
  ]);
  console.log('✓ Inserted events');

  console.log('\n✅ Seeding complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin credentials:');
  console.log('  Email:    admin@monastery360.com');
  console.log('  Password: admin123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  process.exit(0);
};

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
