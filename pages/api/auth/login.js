// pages/api/auth/login.js
import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ Error: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ Error: 'email and password required' });

    // Call your backend login endpoint
    const backendRes = await axios.post('http://localhost:5000/auth/login', { email, password }, { timeout: 10000 });

    if (backendRes?.data?.Status !== 'Success') {
      return res.status(backendRes.status || 401).json(backendRes.data || { Error: 'Login failed' });
    }

    const user = backendRes.data.user || null;
    const cookieValue = String(user?.id ?? '');
    const maxAge = 24 * 60 * 60; // seconds

    const cookieParts = [
      `auth=${cookieValue}`,
      `HttpOnly`,
      `Path=/`,
      `Max-Age=${maxAge}`,
      `SameSite=Lax`
    ];

    // Do not set Secure in localhost http dev
     res.setHeader('Set-Cookie', cookieParts.join('; '));


    return res.status(200).json({ Status: 'Success', user });
  } catch (err) {
    console.error('Next API /api/auth/login error:', err?.response?.data || err.message || err);
    if (err?.response?.data) {
      return res.status(err.response.status || 500).json(err.response.data);
    }
    return res.status(500).json({ Error: 'Login failed' });
  }
}
