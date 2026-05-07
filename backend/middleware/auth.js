const { createClient } = require('@supabase/supabase-js');
const supabase = require('../config/supabase');

// Verify Supabase JWT issued by Supabase Auth
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : null;
  if (!token) return res.status(401).json({ message: 'Not authorized' });

  try {
    // Use Supabase Auth to verify the access token
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return res.status(401).json({ message: 'Token invalid' });

    // Fetch role from our users table
    const { data: profile } = await supabase
      .from('users')
      .select('id, name, email, role')
      .eq('id', user.id)
      .single();

    req.user = profile || { id: user.id, email: user.email, role: 'user' };
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  next();
};

module.exports = { protect, adminOnly };
