require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const commons = (fileName, width = 1200) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

const imagesByMonastery = {
  'Rumtek Monastery': [
    commons('Rumtek Monastery , Dharma Chakra Center, Rumtek, Sikkim.jpg'),
    commons('Rumtek Monastery 02.jpg'),
    commons('Rumtek Monastery NEW.jpg'),
  ],
  'Pemayangtse Monastery': [
    commons('Pemayangtse Monastery, Pelling, West Sikkim 13.jpg'),
    commons('Pemayangtse Monastery, Pelling, West Sikkim 15.jpg'),
    commons('Exterior decorations of Pemayangtse Monastery, Pelling, West Sikkim 01.jpg'),
  ],
  'Tashiding Monastery': [
    commons('Tashiding Monastery.jpg'),
    commons('Tashiding monastery - sikkim.jpg'),
  ],
  'Enchey Monastery': [
    commons('Enchey monastery.jpg'),
    commons('Enchey Monastery in Gangtok district, East Sikkim 17.jpg'),
  ],
  'Ralang Monastery': [
    commons('Ralang monastery sikkim.jpg'),
    commons('Ralang Monastery, Sikkim, India.jpg'),
    commons('Ralang monastery sikkim 1.jpg'),
  ],
  'Yumthang Valley Monastery': [
    commons('Yumthang Valley sikkim.jpg'),
    commons('Yumthang valley, North Sikkim.jpg'),
    commons('Yumthang.jpg'),
  ],
  'Dubdi Monastery': [
    commons('Dubdi monastery.jpg'),
    commons('The dubdi monastery.jpg'),
  ],
  'Phodong Monastery': [
    commons('Phodong monastery - north sikkim.jpg'),
    commons('Phodong "Karma Thubten Tashi ChoKhorling" Monastery at Phodong town, North Sikkim, India 20.jpg'),
    commons('Elevated view of Phodang "Karma Thubten Tashi ChoKhorling" Monastery at Phodong, North Sikkim, India 03.jpg'),
  ],
  'Labrang Monastery': [
    commons('Labrang Monastery.jpg'),
    commons('Labrang "Palden Phuntshog Phodrang" Monastery, Tumlong village, North Sikkim, India 19.jpg'),
    commons('Labrang "Palden Phuntshog Phodrang" Monastery, Tumlong village, North Sikkim, India 26.jpg'),
  ],
  'Sangachoeling Monastery': [
    commons('Full view of Sanga-Choeling Monastery.jpg'),
    commons('Sanga Choeling Monastery, Pelling, West Sikkim 14.jpg'),
    commons('Sanga Choeling Monastery, Pelling, West Sikkim 03.jpg'),
  ],
  'Phensang Monastery': [
    commons('Phensang Monastery, Sikkim India.jpg'),
    commons('Phensong Monastery.jpg'),
    commons('Snow Lion Phensong Monastery.jpg'),
  ],
  'Lachen Monastery': [
    commons('Lachen Monastery Gompa.jpg'),
    commons('Lachen Monastery in Lachen village, North Sikkim, India 01.jpg'),
    commons('Lachen Monastery in Lachen village, North Sikkim, India 04.jpg'),
  ],
};

const eventImages = [
  commons('Cham Dance.jpg'),
  commons('A mandala painting in Sanga-Choeling Monastery.jpg'),
  commons('Thangka at Ralang Monastery sikkim.jpg'),
  commons('Pemayangtse Monastery Art Work.jpg'),
  commons('Tashiding Monastery.jpg'),
  commons('Rumtek Monastery 02.jpg'),
  commons('Lachen Monastery in Lachen village, North Sikkim, India 01.jpg'),
  commons('Full view of Sanga-Choeling Monastery.jpg'),
  commons('Phodong monastery - north sikkim.jpg'),
  commons('Ralang monastery sikkim 1.jpg'),
];

async function replaceMonasteryImages(monastery) {
  const images = imagesByMonastery[monastery.name];
  if (!images) return;

  const { error: deleteError } = await supabase
    .from('monastery_media')
    .delete()
    .eq('monastery_id', monastery.id)
    .eq('type', 'image');
  if (deleteError) throw deleteError;

  const rows = images.map((url, index) => ({
    monastery_id: monastery.id,
    type: 'image',
    url,
    title: `${monastery.name} image ${index + 1}`,
  }));
  const { error: insertError } = await supabase.from('monastery_media').insert(rows);
  if (insertError) throw insertError;
}

async function main() {
  const { data: monasteries, error } = await supabase
    .from('monasteries')
    .select('id, name')
    .order('popularity', { ascending: false });
  if (error) throw error;

  for (const monastery of monasteries) {
    await replaceMonasteryImages(monastery);
  }

  const { data: archives, error: archiveError } = await supabase
    .from('archives')
    .select('id, title, type, monastery_id, monasteries(name)');
  if (archiveError) throw archiveError;

  for (const archive of archives || []) {
    if (!['image', 'mural', 'manuscript'].includes(archive.type)) continue;
    const monasteryName = archive.monasteries?.name;
    const imageSet = imagesByMonastery[monasteryName] || [];
    const replacement = archive.type === 'manuscript'
      ? commons('Pemayangtse Monastery Art Work.jpg')
      : imageSet[1] || imageSet[0];
    if (!replacement) continue;

    const { error: updateError } = await supabase
      .from('archives')
      .update({ file_url: replacement, thumbnail_url: replacement })
      .eq('id', archive.id);
    if (updateError) throw updateError;
  }

  const { data: events, error: eventError } = await supabase
    .from('events')
    .select('id, title')
    .order('date', { ascending: true });
  if (eventError) throw eventError;

  for (let i = 0; i < (events || []).length; i += 1) {
    const { error: updateError } = await supabase
      .from('events')
      .update({ image: eventImages[i % eventImages.length] })
      .eq('id', events[i].id);
    if (updateError) throw updateError;
  }

  console.log(`Updated images for ${Object.keys(imagesByMonastery).length} monasteries`);
  console.log(`Updated ${archives?.length || 0} archive image references where applicable`);
  console.log(`Updated ${events?.length || 0} event images`);
}

main().catch((error) => {
  console.error('Image update failed:', error.message || error);
  process.exit(1);
});
