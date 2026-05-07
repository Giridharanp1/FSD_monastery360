const supabase = require('../config/supabase');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

const getAll = async (req, res) => {
  try {
    const { search, type, monasteryId, page = 1, limit = 12 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = supabase
      .from('archives')
      .select('*, monasteries(id, name)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    if (type) query = query.eq('type', type);
    if (monasteryId) query = query.eq('monastery_id', monasteryId);

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ message: error.message });

    const archives = data.map(a => ({
      ...a,
      fileUrl: a.file_url,
      thumbnailUrl: a.thumbnail_url || '',
      monasteryId: a.monasteries ? { _id: a.monasteries.id, name: a.monasteries.name } : null,
      tags: a.tags || [],
    }));

    res.json({ archives, total: count, pages: Math.ceil(count / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('archives')
      .select('*, monasteries(id, name)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ message: 'Archive not found' });

    res.json({
      ...data,
      fileUrl: data.file_url,
      monasteryId: data.monasteries ? { _id: data.monasteries.id, name: data.monasteries.name } : null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    let fileUrl = req.body.fileUrl || req.body.file_url;

    // Handle file upload to Supabase Storage
    if (req.file) {
      const bucket = req.file.mimetype.startsWith('audio') ? 'audio' : req.file.mimetype === 'application/pdf' ? 'archives' : 'images';
      const fileName = `${Date.now()}-${req.file.originalname}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });
      if (uploadError) return res.status(400).json({ message: uploadError.message });
      const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(fileName);
      fileUrl = publicUrl;
    }

    const { data, error } = await supabase
      .from('archives')
      .insert({
        title: req.body.title,
        description: req.body.description || '',
        type: req.body.type,
        file_url: fileUrl,
        thumbnail_url: req.body.thumbnailUrl || '',
        monastery_id: req.body.monasteryId || null,
        tags: req.body.tags ? (Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map(t => t.trim())) : [],
        year: req.body.year || null,
        uploaded_by: req.user?.id,
      })
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });
    res.status(201).json({ ...data, fileUrl: data.file_url });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('archives')
      .update({
        title: req.body.title,
        description: req.body.description,
        type: req.body.type,
        file_url: req.body.fileUrl,
        monastery_id: req.body.monasteryId || null,
        tags: req.body.tags ? (Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map(t => t.trim())) : [],
        year: req.body.year || null,
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });
    res.json({ ...data, fileUrl: data.file_url });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const { error } = await supabase.from('archives').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ message: error.message });
    res.json({ message: 'Archive deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove, upload };
