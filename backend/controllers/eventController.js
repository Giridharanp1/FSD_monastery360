const supabase = require('../config/supabase');

const getAll = async (req, res) => {
  try {
    const { monasteryId, category, upcoming } = req.query;

    let query = supabase
      .from('events')
      .select('*, monasteries(id, name, region, address)')
      .order('date', { ascending: true });

    if (monasteryId) query = query.eq('monastery_id', monasteryId);
    if (category) query = query.eq('category', category);
    if (upcoming === 'true') query = query.gte('date', new Date().toISOString());

    const { data, error } = await query;
    if (error) return res.status(500).json({ message: error.message });

    const events = data.map(e => ({
      ...e,
      monasteryId: e.monasteries ? { _id: e.monasteries.id, name: e.monasteries.name, location: { region: e.monasteries.region } } : null,
      bookingLimit: e.booking_limit,
      bookedCount: e.booked_count,
      isFree: e.is_free,
    }));

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('events')
      .select('*, monasteries(id, name, region, address, latitude, longitude)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ message: 'Event not found' });

    res.json({
      ...data,
      monasteryId: data.monasteries ? {
        _id: data.monasteries.id,
        name: data.monasteries.name,
        location: { region: data.monasteries.region },
        coordinates: { lat: data.monasteries.latitude, lng: data.monasteries.longitude },
      } : null,
      bookingLimit: data.booking_limit,
      bookedCount: data.booked_count,
      isFree: data.is_free,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { title, description, date, endDate, monasteryId, bookingLimit, category, isFree, price, image } = req.body;

    const { data, error } = await supabase
      .from('events')
      .insert({
        title, description, date,
        end_date: endDate || null,
        monastery_id: monasteryId,
        booking_limit: Number(bookingLimit) || 100,
        booked_count: 0,
        category: category || 'Festival',
        is_free: isFree !== false,
        price: Number(price) || 0,
        image: image || '',
      })
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { title, description, date, endDate, monasteryId, bookingLimit, category, isFree, price, image } = req.body;

    const { data, error } = await supabase
      .from('events')
      .update({
        title, description, date,
        end_date: endDate || null,
        monastery_id: monasteryId,
        booking_limit: Number(bookingLimit),
        category,
        is_free: isFree,
        price: Number(price) || 0,
        image: image || '',
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ message: error.message });
    res.json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const { error } = await supabase.from('events').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ message: error.message });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bookEvent = async (req, res) => {
  try {
    const { name, email, seats = 1 } = req.body;

    // Fetch event with row lock via RPC or re-check
    const { data: event, error: fetchError } = await supabase
      .from('events')
      .select('id, booking_limit, booked_count')
      .eq('id', req.params.id)
      .single();

    if (fetchError || !event) return res.status(404).json({ message: 'Event not found' });
    if (event.booked_count + Number(seats) > event.booking_limit)
      return res.status(400).json({ message: 'No seats available' });

    // Check duplicate booking
    const { data: existing } = await supabase
      .from('event_bookings')
      .select('id')
      .eq('event_id', req.params.id)
      .eq('email', email)
      .maybeSingle();

    if (existing) return res.status(400).json({ message: 'Already booked with this email' });

    // Insert booking
    await supabase.from('event_bookings').insert({
      event_id: req.params.id,
      user_id: req.user?.id || null,
      name, email,
      seats: Number(seats),
    });

    // Increment booked_count
    const { data: updated } = await supabase
      .from('events')
      .update({ booked_count: event.booked_count + Number(seats) })
      .eq('id', req.params.id)
      .select()
      .single();

    res.json({ message: 'Booking confirmed', event: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove, bookEvent };
