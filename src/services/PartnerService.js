import { API_URL } from '../config';
import { mapLearningPath, mapCities, mapPhrasebook } from '../utils/partnerMap';

// Layanan kelompok lain dipanggil LEWAT gateway Edvanta (/api/partner/...).
// Gateway yang menyisipkan X-API-Key mitra, jadi kunci tidak pernah ada di aplikasi.
const HISTORY = `${API_URL}/partner/history`;
const LINGO = `${API_URL}/partner/lingo`;
const TIMEOUT_MS = 12000;

export class PartnerError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function messageFrom(data, status) {
  if (status === 404) return 'Data tidak ditemukan';
  if (status >= 500) return 'Layanan kelompok lain sedang tidak aktif, coba lagi nanti';
  if (status === 429) return 'Terlalu banyak permintaan, coba lagi sebentar';
  const e = data && (data.error || data.detail || data.message);
  if (typeof e === 'string') return e;
  if (e && typeof e.message === 'string') return e.message;
  return `Permintaan gagal (${status})`;
}

async function get(url, token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!res.ok) throw new PartnerError(messageFrom(data, res.status), res.status);
    return data;
  } catch (e) {
    if (e instanceof PartnerError) throw e;
    if (e.name === 'AbortError') throw new PartnerError('Koneksi terlalu lama, coba lagi', 0);
    throw new PartnerError('Tidak dapat terhubung ke server', 0);
  } finally {
    clearTimeout(timer);
  }
}

// TheHistoryOfIndonesia: era dan bab berurutan beserta video.
export async function getHistoryPath(token) {
  return mapLearningPath(await get(`${HISTORY}/learning-path`, token));
}

// LingoGo: cari kota. LingoGo membalas 404 bila tidak ada yang cocok, kita ubah jadi daftar kosong.
export async function searchCities(token, q) {
  try {
    const d = await get(`${LINGO}/cities?q=${encodeURIComponent(q.trim())}&ui=id&limit=15`, token);
    return mapCities(d);
  } catch (e) {
    if (e instanceof PartnerError && e.status === 404) return [];
    throw e;
  }
}

// LingoGo: frasa per kategori untuk satu kota (lang opsional, kosong = bahasa utama kota).
export async function getPhrasebook(token, code, lang) {
  const qs = `ui=id&pron=id${lang ? `&lang=${encodeURIComponent(lang)}` : ''}`;
  return mapPhrasebook(await get(`${LINGO}/cities/${encodeURIComponent(code)}/phrasebook?${qs}`, token));
}
