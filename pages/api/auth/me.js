// pages/api/auth/me.js
// Proxy /api/auth/me from Next.js to your backend, forwarding the auth cookie.
// Make sure NEXT_PUBLIC_API_URL is set (e.g. http://localhost:5000)

import axios from 'axios';
import { parse } from 'cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ Error: 'Method not allowed' });
  }

  try {
    const rawCookie = req.headers?.cookie || '';
    const cookies = parse(rawCookie || '');
    const authCookie = cookies.auth;

    // If no auth cookie present, return 401 (guest)
    if (!authCookie) {
      console.log('/api/auth/me - no auth cookie found in request');
      return res.status(401).json({ authenticated: false });
    }

    // Forward cookie to backend /api/auth/me so backend's requireAuth can validate it.
    const backendUrl = `${API_URL.replace(/\/$/, '')}/api/auth/me`;

    const backendRes = await axios.get(backendUrl, {
      headers: {
        // forward cookie header (important)
        Cookie: rawCookie,
      },
      maxRedirects: 0,
      timeout: 5000,
      validateStatus: () => true, // we'll handle non-2xx explicitly
    });

    // If backend replied with non-2xx, forward status and body
    if (backendRes.status < 200 || backendRes.status >= 300) {
      return res.status(backendRes.status).json(backendRes.data || { Error: 'Backend error' });
    }

    // Success: forward backend response body
    return res.status(200).json(backendRes.data);
  } catch (err) {
    console.error('/api/auth/me proxy error:', err?.message || err);
    return res.status(500).json({ Error: 'Server error' });
  }
}
