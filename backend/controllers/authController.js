const supabase = require('../config/supabase');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });

    // Create auth user via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (authError) return res.status(400).json({ message: authError.message });

    // Insert profile into users table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .insert({ id: authData.user.id, name, email, role: 'user' })
      .select()
      .single();
    if (profileError) return res.status(400).json({ message: profileError.message });

    // Sign in to get session token
    const { data: session, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) return res.status(400).json({ message: signInError.message });

    res.status(201).json({
      token: session.session.access_token,
      user: { id: profile.id, name: profile.name, email: profile.email, role: profile.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return res.status(401).json({ message: 'Invalid credentials' });

    const { data: profile } = await supabase
      .from('users')
      .select('id, name, email, role')
      .eq('id', data.user.id)
      .single();

    res.json({
      token: data.session.access_token,
      user: { id: profile.id, name: profile.name, email: profile.email, role: profile.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMe = async (req, res) => res.json(req.user);

module.exports = { register, login, getMe };
