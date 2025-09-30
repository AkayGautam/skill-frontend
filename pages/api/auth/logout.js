// pages/api/auth/logout.js
import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ Error: 'Method not allowed' });
  }

  try {
    // Call backend logout
    await axios.post('http://localhost:5000/auth/logout', {}, { timeout: 5000 });

    // Also clear cookie on Next.js side
    res.setHeader('Set-Cookie', 'auth=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');

    return res.json({ Status: 'Success' });
  } catch (err) {
    console.error('Next /api/auth/logout error:', err?.response?.data || err.message);
    return res.status(500).json({ Status: 'Error', error: err.message });
  }
}
