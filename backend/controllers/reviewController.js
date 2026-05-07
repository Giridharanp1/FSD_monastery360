const supabase = require('../config/supabase');

const getByMonastery = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, users(id, name)')
      .eq('monastery_id', req.params.monasteryId)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: error.message });

    const reviews = data.map(r => ({
      ...r,
      _id: r.id,
      monasteryId: r.monastery_id,
      userId: r.users ? { _id: r.users.id, name: r.users.name } : { name: 'Anonymous' },
    }));

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { monasteryId, rating, comment } = req.body;

    // Check duplicate
    const { data: existing } = await supabase
      .from('reviews')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('monastery_id', monasteryId)
      .maybeSingle();

    if (existing) return res.status(400).json({ message: 'You already reviewed this monastery' });

    const { data, error } = await supabase
      .from('reviews')
      .insert({ user_id: req.user.id, monastery_id: monasteryId, rating: Number(rating), comment })
      .select('*, users(id, name)')
      .single();

    if (error) return res.status(400).json({ message: error.message });

    // Increment popularity
    await supabase.rpc('increment_popularity', { monastery_id_input: monasteryId });

    res.status(201).json({
      ...data,
      _id: data.id,
      monasteryId: data.monastery_id,
      userId: data.users ? { _id: data.users.id, name: data.users.name } : { name: req.user.name },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const { data: review, error: fetchError } = await supabase
      .from('reviews')
      .select('id, user_id')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !review) return res.status(404).json({ message: 'Review not found' });
    if (review.user_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const { error } = await supabase.from('reviews').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ message: error.message });
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAll = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*, users(id, name), monasteries(id, name)')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: error.message });

    const reviews = data.map(r => ({
      ...r,
      _id: r.id,
      userId: r.users ? { name: r.users.name } : { name: 'Anonymous' },
      monasteryId: r.monasteries ? { name: r.monasteries.name } : null,
    }));

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getByMonastery, create, remove, getAll };
