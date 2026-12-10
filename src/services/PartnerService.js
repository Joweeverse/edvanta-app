import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import { mapLearningPath, mapCities, mapPhrasebook, mapKelasWisata } from '../utils/partnerMap';

// Layanan kelompok lain dipanggil lewat LAYANAN INTEGRASI Edvanta (di luar STB, Vercel).
// Kunci mitra tersimpan di layanan itu, bukan di aplikasi.
// Urutan ketahanan: (1) layanan integrasi, (2) jalur cadangan lewat gateway STB (/api/partner/...),
// (3) data tersimpan di ponsel dari panggilan berhasil terakhir.
const INTEGRASI = (process.env.EXPO_PUBLIC_INTEGRASI_URL || 'https://edvanta-integrasi.vercel.app') + '/api/integrasi';
const GATEWAY = `${API_URL}/partner`;
const TIMEOUT_MS = 12000;
const CACHE_PREFIX = 'partner_cache:';

// 'network' bila data baru dari server, 'cache' bila memakai salinan di ponsel. Dipakai layar untuk menampilkan catatan.
let lastSource = 'network';
export function getLastSource() {
  return lastSource;
}

export class PartnerError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function messageFrom(data, status) {
  if (status === 404) return 'Data tidak ditemukan';
  if (data && data.code === 'EDVANTA_DOWN') return 'Server Edvanta sedang tidak dapat dihubungi, coba lagi nanti';
  if (status >= 500) return 'Layanan kelompok lain sedang tidak aktif, coba lagi nanti';
  if (status === 429) return 'Terlalu banyak permintaan, coba lagi sebentar';
  const e = data && (data.error || data.detail || data.message);
  if (typeof e === 'string') return e;
  if (e && typeof e.message === 'string') return e.message;
  return `Permintaan gagal (${status})`;
}

async function getOnce(url, token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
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

// partnerPath contoh: 'history/learning-path'. 404 dari mitra tidak dicoba lewat jalur lain dan tidak memakai cache.
// bases: jalur yang dicoba berurutan. Layanan gabungan hanya ada di layanan integrasi, jadi tanpa jalur gateway.
async function get(partnerPath, token, bases = [INTEGRASI, GATEWAY]) {
  const cacheKey = CACHE_PREFIX + partnerPath;
  let lastErr = null;
  for (const base of bases) {
    try {
      const data = await getOnce(`${base}/${partnerPath}`, token);
      lastSource = 'network';
      AsyncStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), data })).catch(() => {});
      return data;
    } catch (e) {
      if (e instanceof PartnerError && e.status === 404) throw e;
      lastErr = e;
    }
  }
  try {
    const raw = await AsyncStorage.getItem(cacheKey);
    if (raw) { lastSource = 'cache'; return JSON.parse(raw).data; }
  } catch { /* abaikan */ }
  throw lastErr || new PartnerError('Tidak dapat terhubung ke server', 0);
}

// TheHistoryOfIndonesia: era dan bab berurutan beserta video.
export async function getHistoryPath(token) {
  return mapLearningPath(await get('history/learning-path', token));
}

// LingoGo: cari kota. LingoGo membalas 404 bila tidak ada yang cocok, kita ubah jadi daftar kosong.
export async function searchCities(token, q) {
  try {
    const d = await get(`lingo/cities?q=${encodeURIComponent(q.trim())}&ui=id&limit=15`, token);
    return mapCities(d);
  } catch (e) {
    if (e instanceof PartnerError && e.status === 404) return [];
    throw e;
  }
}

// LingoGo: frasa per kategori untuk satu kota (lang opsional, kosong = bahasa utama kota).
export async function getPhrasebook(token, code, lang) {
  const qs = `ui=id&pron=id${lang ? `&lang=${encodeURIComponent(lang)}` : ''}`;
  return mapPhrasebook(await get(`lingo/cities/${encodeURIComponent(code)}/phrasebook?${qs}`, token));
}

// Layanan gabungan Kelas Bahasa Wisata: frasa LingoGo + kelas Edvanta + sejarah Kiwi untuk satu kota,
// lengkap dengan materi dan kuis yang dibuat layanan integrasi.
export async function getKelasWisata(token, code, lang, soal = 5) {
  const qs = `soal=${soal}${lang ? `&lang=${encodeURIComponent(lang)}` : ''}`;
  return mapKelasWisata(await get(`kelas-wisata/${encodeURIComponent(code)}?${qs}`, token, [INTEGRASI]));
}
