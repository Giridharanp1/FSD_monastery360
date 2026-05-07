const supabase = require('../config/supabase');

const getAll = async (req, res) => {
  try {
    const { search, region, type, sort = 'popularity', page = 1, limit = 12 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('monasteries')
      .select('*, monastery_media(type, url)', { count: 'exact' });

    if (search) query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    if (region) query = query.eq('region', region);
    if (type) query = query.eq('type', type);

    query = query
      .order(sort === '-popularity' || sort === 'popularity' ? 'popularity' : 'created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ message: error.message });

    // Shape data to match frontend expectations
    const monasteries = data.map(m => ({
      ...m,
      images: m.monastery_media?.filter(x => x.type === 'image').map(x => x.url) || [],
      audioGuides: m.monastery_media?.filter(x => x.type === 'audio').map(x => ({ url: x.url, title: x.title || 'Audio Guide', language: x.language || 'English' })) || [],
      location: { region: m.region, address: m.address },
      coordinates: { lat: m.latitude, lng: m.longitude },
      tags: m.tags || [],
      nearbyAttractions: m.nearby_attractions || [],
    }));

    res.json({ monasteries, total: count, pages: Math.ceil(count / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('monasteries')
      .select('*, monastery_media(type, url, title, language)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ message: 'Monastery not found' });

    const monastery = {
      ...data,
      images: data.monastery_media?.filter(x => x.type === 'image').map(x => x.url) || [],
      audioGuides: data.monastery_media?.filter(x => x.type === 'audio').map(x => ({ url: x.url, title: x.title || 'Audio Guide', language: x.language || 'English' })) || [],
      location: { region: data.region, address: data.address },
      coordinates: { lat: data.latitude, lng: data.longitude },
      tags: data.tags || [],
      nearbyAttractions: data.nearby_attractions || [],
    };

    res.json(monastery);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, description, history, architecture, location, coordinates, images, audioGuides, tags, type, established, entryFee, nearbyAttractions, popularity } = req.body;

    const { data, error } = await supabase
      .from('monasteries')
      .insert({
        name, description, history, architecture,
        region: location?.region,
        address: location?.address,
        latitude: coordinates?.lat,
        longitude: coordinates?.lng,
        tags: tags || [],
        type: type || 'Buddhist',
        established,
        entry_fee: entryFee,
        nearby_attractions: nearbyAttractions || [],
        popularity: popularity || 0,
      })
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });

    // Insert media
    const mediaRows = [
      ...(images || []).map(url => ({ monastery_id: data.id, type: 'image', url })),
      ...(audioGuides || []).map(g => ({ monastery_id: data.id, type: 'audio', url: g.url, title: g.title, language: g.language })),
    ];
    if (mediaRows.length) await supabase.from('monastery_media').insert(mediaRows);

    res.status(201).json({ ...data, images: images || [], audioGuides: audioGuides || [], location: { region: data.region, address: data.address }, coordinates: { lat: data.latitude, lng: data.longitude } });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { name, description, history, architecture, location, coordinates, images, audioGuides, tags, type, established, entryFee, nearbyAttractions } = req.body;

    const { data, error } = await supabase
      .from('monasteries')
      .update({
        name, description, history, architecture,
        region: location?.region,
        address: location?.address,
        latitude: coordinates?.lat,
        longitude: coordinates?.lng,
        tags: tags || [],
        type,
        established,
        entry_fee: entryFee,
        nearby_attractions: nearbyAttractions || [],
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });

    // Replace media
    await supabase.from('monastery_media').delete().eq('monastery_id', req.params.id);
    const mediaRows = [
      ...(images || []).map(url => ({ monastery_id: data.id, type: 'image', url })),
      ...(audioGuides || []).map(g => ({ monastery_id: data.id, type: 'audio', url: g.url, title: g.title, language: g.language })),
    ];
    if (mediaRows.length) await supabase.from('monastery_media').insert(mediaRows);

    res.json({ ...data, images: images || [], location: { region: data.region, address: data.address }, coordinates: { lat: data.latitude, lng: data.longitude } });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const { error } = await supabase.from('monasteries').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ message: error.message });
    res.json({ message: 'Monastery deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
