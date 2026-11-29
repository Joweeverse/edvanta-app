import { API_URL } from '../config';

const TIMEOUT_MS = 15000;

// Daftar mentor (id, nama, bio, tautan, poin). Butuh aturan List pada koleksi users
// yang mengizinkan pengguna login melihat akun ber-role mentor.
export async function getMentors(token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const filter = encodeURIComponent('role="mentor"');
    const res = await fetch(`${API_URL}/auth/records?filter=${filter}&sort=-credibility_points&perPage=100`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!res.ok) {
      const msg = (data && (data.error || data.message)) || `Permintaan gagal (${res.status})`;
      throw new Error(typeof msg === 'string' ? msg : 'Gagal memuat mentor');
    }
    return (data && data.items) || [];
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Koneksi terlalu lama, coba lagi');
    if (e instanceof TypeError) throw new Error('Tidak dapat terhubung ke server');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
