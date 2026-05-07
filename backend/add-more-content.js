require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const commons = (fileName, width = 1200) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

const monasteries = [
  {
    name: 'Dubdi Monastery',
    description: 'A historic hilltop monastery near Yuksom, often regarded as one of the oldest monasteries in Sikkim.',
    history: 'Established in 1701 by Lhatsun Namkha Jigme, Dubdi is closely tied to the founding history of the former Kingdom of Sikkim.',
    architecture: 'Compact Tibetan-style monastery reached by a forested uphill walk, with painted interiors and a quiet heritage setting.',
    region: 'West',
    address: 'Yuksom, West Sikkim',
    latitude: 27.366459,
    longitude: 88.230143,
    tags: ['Nyingma', 'Oldest', 'Yuksom', 'Heritage'],
    type: 'Buddhist',
    popularity: 78,
    established: '1701',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Norbugang Coronation Throne', distance: '3 km' }, { name: 'Kathok Lake', distance: '2 km' }],
    images: [commons('Dubdi Monastery.jpg'), commons('Dubdi Monastery Sikkim.jpg')],
  },
  {
    name: 'Phodong Monastery',
    description: 'A major Karma Kagyu monastery in North Sikkim, known for murals, monastic life, and annual cham dances.',
    history: 'Built in the 18th century under Chogyal Gyurmed Namgyal and later reconstructed, Phodong remains one of Sikkim’s important monasteries.',
    architecture: 'Large monastery complex with traditional Tibetan features, prayer halls, murals, and a spacious hillside setting.',
    region: 'North',
    address: 'Phodong, North Sikkim',
    latitude: 27.4,
    longitude: 88.5667,
    tags: ['Karma Kagyu', 'Murals', 'Cham Dance'],
    type: 'Tibetan',
    popularity: 80,
    established: '1740',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Labrang Monastery', distance: '2 km' }, { name: 'Mangan', distance: '36 km' }],
    images: [commons('Phodong Monastery.JPG'), commons('Phodong Monastery Sikkim.jpg')],
  },
  {
    name: 'Labrang Monastery',
    description: 'A peaceful Nyingma monastery near Phodong, surrounded by forested hills and known for its traditional structure.',
    history: 'Constructed in the 19th century by Gyalshe Rigzing Chempa, Labrang was built in memory of Latsun Chembo.',
    architecture: 'Distinctive wooden structure with traditional monastery form, reinforced after earthquake damage while retaining its heritage character.',
    region: 'North',
    address: 'Phodong, North Sikkim',
    latitude: 27.4181,
    longitude: 88.5794,
    tags: ['Nyingma', 'Forest', 'Heritage'],
    type: 'Buddhist',
    popularity: 67,
    established: '1844',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Phodong Monastery', distance: '2 km' }, { name: 'Tumlong Palace Ruins', distance: 'Nearby' }],
    images: [commons('Labrang Monastery Sikkim.jpg'), commons('Labrang Monastery, Sikkim.jpg')],
  },
  {
    name: 'Sangachoeling Monastery',
    description: 'A revered monastery above Pelling, valued for its old lineage, panoramic setting, and quiet pilgrimage atmosphere.',
    history: 'Founded in the late 17th century, Sangachoeling is among the earliest monastic sites in Sikkim.',
    architecture: 'Hilltop monastery with traditional prayer halls and sweeping views over the Pelling landscape.',
    region: 'West',
    address: 'Pelling, West Sikkim',
    latitude: 27.316,
    longitude: 88.226,
    tags: ['Pelling', 'Ancient', 'Pilgrimage'],
    type: 'Buddhist',
    popularity: 73,
    established: '1697',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Pemayangtse Monastery', distance: '4 km' }, { name: 'Pelling Skywalk', distance: 'Nearby' }],
    images: [commons('Sanga Choeling Monastery.jpg'), commons('Sanga Choeling Monastery Sikkim.jpg')],
  },
  {
    name: 'Phensang Monastery',
    description: 'A Nyingma monastery north of Gangtok, known for its scenic surroundings and traditional annual religious dances.',
    history: 'Originally established in the early 18th century and rebuilt after fire damage, Phensang continues an active monastic tradition.',
    architecture: 'Traditional monastery architecture with prayer halls set against a quiet hillside landscape.',
    region: 'North',
    address: 'Phensang, North Sikkim',
    latitude: 27.392,
    longitude: 88.585,
    tags: ['Nyingma', 'Cham Dance', 'Hillside'],
    type: 'Sikkimese',
    popularity: 66,
    established: '1721',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Kabi Lungchok', distance: 'Nearby' }, { name: 'Gangtok', distance: '27 km' }],
    images: [commons('Phensang Monastery.jpg'), commons('Phensang Monastery Sikkim.jpg')],
  },
  {
    name: 'Lachen Monastery',
    description: 'A North Sikkim monastery serving the mountain community of Lachen, with views of high Himalayan terrain.',
    history: 'The monastery is an important spiritual centre for Lachen and nearby high-altitude villages.',
    architecture: 'Colorful mountain monastery with prayer flags, murals, and traditional Tibetan Buddhist ornamentation.',
    region: 'North',
    address: 'Lachen, North Sikkim',
    latitude: 27.716,
    longitude: 88.557,
    tags: ['North Sikkim', 'Mountain', 'Remote'],
    type: 'Tibetan',
    popularity: 62,
    established: '19th century',
    entry_fee: 'Free',
    nearby_attractions: [{ name: 'Gurudongmar Lake Route', distance: 'Nearby' }, { name: 'Lachen Village', distance: '0.5 km' }],
    images: [commons('Lachen Monastery.jpg'), commons('Lachen Monastery Sikkim.jpg')],
  },
];

const archivesFor = (monastery) => [
  {
    title: `${monastery.name} Photo Archive`,
    description: `Curated visual archive documenting the architecture and setting of ${monastery.name}.`,
    type: 'image',
    file_url: monastery.images[0],
    tags: ['photo archive', monastery.region.toLowerCase(), 'monastery'],
    year: monastery.established,
  },
  {
    title: `${monastery.name} Heritage Notes`,
    description: `Reference notes about the history, rituals, and community context of ${monastery.name}.`,
    type: 'pdf',
    file_url: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
    tags: ['heritage', 'history', 'notes'],
    year: monastery.established,
  },
];

const eventFor = (monastery, index) => ({
  title: `${monastery.name} Heritage Walk 2026`,
  description: `Guided heritage walk covering the history, architecture, and sacred spaces of ${monastery.name}.`,
  date: new Date(Date.UTC(2026, 8 + (index % 3), 5 + index, 4, 30, 0)).toISOString(),
  end_date: null,
  booking_limit: 80,
  booked_count: 0,
  category: 'Tour',
  is_free: true,
  price: 0,
  image: monastery.images[0],
});

async function maybeInsertMonastery(monastery) {
  const { data: existing, error: lookupError } = await supabase
    .from('monasteries')
    .select('id, name')
    .eq('name', monastery.name)
    .maybeSingle();
  if (lookupError) throw lookupError;

  let monasteryId = existing?.id;
  if (!monasteryId) {
    const { images, ...payload } = monastery;
    const { data, error } = await supabase.from('monasteries').insert(payload).select('id').single();
    if (error) throw error;
    monasteryId = data.id;
    console.log(`Added monastery: ${monastery.name}`);
  } else {
    console.log(`Monastery exists: ${monastery.name}`);
  }

  for (const url of monastery.images) {
    const { data: existingMedia, error: mediaLookupError } = await supabase
      .from('monastery_media')
      .select('id')
      .eq('monastery_id', monasteryId)
      .eq('url', url)
      .maybeSingle();
    if (mediaLookupError) throw mediaLookupError;
    if (!existingMedia) {
      const { error } = await supabase.from('monastery_media').insert({ monastery_id: monasteryId, type: 'image', url });
      if (error) throw error;
    }
  }

  for (const archive of archivesFor(monastery)) {
    const { data: existingArchive, error: archiveLookupError } = await supabase
      .from('archives')
      .select('id')
      .eq('title', archive.title)
      .maybeSingle();
    if (archiveLookupError) throw archiveLookupError;
    if (!existingArchive) {
      const { error } = await supabase.from('archives').insert({ ...archive, monastery_id: monasteryId });
      if (error) throw error;
      console.log(`Added archive: ${archive.title}`);
    }
  }

  const event = eventFor(monastery, monasteries.findIndex((m) => m.name === monastery.name));
  const { data: existingEvent, error: eventLookupError } = await supabase
    .from('events')
    .select('id')
    .eq('title', event.title)
    .maybeSingle();
  if (eventLookupError) throw eventLookupError;
  if (!existingEvent) {
    const { error } = await supabase.from('events').insert({ ...event, monastery_id: monasteryId });
    if (error) throw error;
    console.log(`Added event: ${event.title}`);
  }
}

async function main() {
  for (const monastery of monasteries) {
    await maybeInsertMonastery(monastery);
  }

  const [{ count: monasteryCount }, { count: archiveCount }, { count: eventCount }] = await Promise.all([
    supabase.from('monasteries').select('*', { count: 'exact', head: true }),
    supabase.from('archives').select('*', { count: 'exact', head: true }),
    supabase.from('events').select('*', { count: 'exact', head: true }),
  ]);

  console.log('\nContent update complete');
  console.log(`Monasteries: ${monasteryCount}`);
  console.log(`Archives: ${archiveCount}`);
  console.log(`Events: ${eventCount}`);
}

main().catch((error) => {
  console.error('Failed to add content:', error.message || error);
  process.exit(1);
});
