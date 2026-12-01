const TIMEOUT_MS = 15000;

// GET JSON dengan Bearer token. Pesan error sudah dalam bahasa Indonesia.
export async function getJson(url, token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!res.ok) {
      const msg = data && (data.error || data.message);
      throw new Error(typeof msg === 'string' ? msg : `Permintaan gagal (${res.status})`);
    }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Koneksi terlalu lama, coba lagi');
    if (e instanceof TypeError) throw new Error('Tidak dapat terhubung ke server');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
