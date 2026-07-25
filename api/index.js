// ============================================================
// PAK-CNIC LOOKUP PROXY
// ============================================================
// Channel : https://t.me/Fizzahacking
// Owner   : @FizzaGirl
// API Key : NITINISBEST
// ============================================================

const CHANNEL = 'https://t.me/Fizzahacking';
const OWNER = '@FizzaGirl';
const REQUIRED_KEY = 'NITINISBEST';

// ---------- PAK-CNIC API ----------
const CNIC_API_URL = (q) =>
  `https://rack-72au.onrender.com/pak-cnic?q=${encodeURIComponent(q)}`;

// ---------- Clean Object (Remove any branding) ----------
function cleanObject(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => cleanObject(item));
  }
  if (obj && typeof obj === 'object') {
    const newObj = {};
    const blocked = [
      'username', 'user', 'name', 'fullname', 'displayname', 'handle',
      'channel', 'channelname', 'social', 'socialmedia', 'author',
      'creator', 'owner', 'admin', 'moderator', 'branding', 'promo',
      'promotional', 'sponsor', 'instagram', 'twitter', 'facebook',
      'youtube', 'tiktok', 'profile', 'avatar', 'picture', 'photo',
      'contact', 'email', 'phone', 'mobile', 'credits', 'credit',
      'attribution', 'source', 'copyright', 'license', 'terms', 'policy',
      'api_name', 'api_info', 'rack', 'yeuiin', 'kihoerack'
    ];
    for (const [key, value] of Object.entries(obj)) {
      const lower = key.toLowerCase();
      if (blocked.some(b => lower.includes(b))) continue;
      newObj[key] = cleanObject(value);
    }
    return newObj;
  }
  return obj;
}

// ---------- Main Handler ----------
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { q, api_key } = req.query;

  // 🔐 API Key Check – सिर्फ NITINISBEST ही चलेगी
  if (api_key !== REQUIRED_KEY) {
    return res.status(401).json({
      error: 'Invalid API Key. Only "NITINISBEST" is allowed.',
      channel: CHANNEL,
      owner: OWNER
    });
  }

  if (!q) {
    return res.status(400).json({
      error: 'Missing "q" parameter (CNIC number)',
      channel: CHANNEL,
      owner: OWNER
    });
  }

  try {
    const response = await fetch(CNIC_API_URL(q));
    if (!response.ok) {
      return res.status(response.status).json({
        error: `Upstream error: ${response.status}`,
        channel: CHANNEL,
        owner: OWNER
      });
    }

    const data = await response.json();
    const cleaned = cleanObject(data);

    // Agar data empty है तो error
    if (!cleaned || Object.keys(cleaned).length === 0) {
      return res.status(200).json({
        message: 'No data found for this CNIC',
        channel: CHANNEL,
        owner: OWNER
      });
    }

    // अपनी ब्रांडिंग जोड़ें
    cleaned.channel = CHANNEL;
    cleaned.owner = OWNER;

    return res.status(200).json(cleaned);
  } catch (err) {
    return res.status(500).json({
      error: 'Internal server error: ' + err.message,
      channel: CHANNEL,
      owner: OWNER
    });
  }
}
