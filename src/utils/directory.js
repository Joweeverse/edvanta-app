// Logika murni untuk filter kelas dan direktori mentor (mudah diuji).

const norm = (v) => String(v == null ? '' : v).trim().toLowerCase();

// Nama mentor dari hasil expand=mentor (kosong bila tidak ada).
export function mentorNameOf(cls) {
  return (cls && cls.expand && cls.expand.mentor && cls.expand.mentor.name) || '';
}

// Daftar kategori unik (tanpa membedakan huruf besar/kecil), urut abjad.
export function categoriesOf(classes) {
  const seen = new Map();
  (classes || []).forEach((c) => {
    const label = String((c && c.category) || '').trim();
    if (label && !seen.has(label.toLowerCase())) seen.set(label.toLowerCase(), label);
  });
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

// Filter kelas berdasarkan teks (judul, kategori, mentor) dan kategori terpilih.
export function filterClasses(classes, { query = '', category = null } = {}) {
  const q = norm(query);
  const cat = category ? norm(category) : null;
  return (classes || []).filter((c) => {
    if (cat && norm(c.category) !== cat) return false;
    if (!q) return true;
    return norm(`${c.title} ${c.category} ${mentorNameOf(c)}`).includes(q);
  });
}

// Urutkan mentor berdasarkan poin (terbanyak dulu), seri diurutkan nama.
export function rankMentors(mentors) {
  return [...(mentors || [])]
    .map((m) => ({ ...m, points: Number(m.credibility_points) || 0 }))
    .sort((a, b) => b.points - a.points || String(a.name || '').localeCompare(String(b.name || '')))
    .map((m, i) => ({ ...m, rank: i + 1 }));
}

export const topMentors = (mentors, n = 3) => rankMentors(mentors).slice(0, n);

// Cari mentor berdasarkan nama atau bio.
export function filterMentors(ranked, query = '') {
  const q = norm(query);
  if (!q) return ranked;
  return ranked.filter((m) => norm(`${m.name} ${m.bio}`).includes(q));
}

export function initials(name) {
  const w = String(name || '?').trim().split(/\s+/).slice(0, 2);
  return w.map((x) => x[0]).join('').toUpperCase() || '?';
}
