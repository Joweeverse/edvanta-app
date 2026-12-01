// Rekomendasi kelas dengan fuzzy logic (model Sugeno).
// Masukan  : (1) minat   = kesamaan kategori dengan kelas yang pernah diikuti siswa (0..1)
//            (2) mentor  = poin kredibilitas mentor dibanding mentor lain (0..1)
//            (3) beban   = kelas yang sedang berjalan + panjang kelas calon (skala bebas)
// Keluaran : skor kecocokan 0..100, rata-rata berbobot dari semua aturan yang aktif.

// ---- Fungsi keanggotaan ----
export const tri = (x, a, b, c) => {
  if (x <= a || x >= c) return x === b ? 1 : 0;
  return x < b ? (x - a) / (b - a) : (c - x) / (c - b);
};
const shoulderLow = (x, a, b) => (x <= a ? 1 : x >= b ? 0 : (b - x) / (b - a)); // turun
const shoulderHigh = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a)); // naik

// Minat dan mentor memakai himpunan yang sama pada skala 0..1.
export function fuzzify01(x) {
  return {
    rendah: shoulderLow(x, 0.2, 0.5),
    sedang: tri(x, 0.2, 0.5, 0.8),
    tinggi: shoulderHigh(x, 0.5, 0.8),
  };
}
export function fuzzifyBeban(t) {
  return {
    ringan: shoulderLow(t, 2, 4),
    sedang: tri(t, 2, 4, 6),
    berat: shoulderHigh(t, 4, 7),
  };
}

// ---- Basis aturan ----
// Nilai dasar untuk (minat, mentor), lalu disesuaikan oleh beban.
export const BASE = {
  tinggi: { tinggi: 95, sedang: 85, rendah: 70 },
  sedang: { tinggi: 75, sedang: 60, rendah: 45 },
  rendah: { tinggi: 55, sedang: 40, rendah: 25 },
};
export const BEBAN_DELTA = { ringan: 5, sedang: 0, berat: -15 };

export const RULES = [];
for (const mi of Object.keys(BASE)) {
  for (const me of Object.keys(BASE[mi])) {
    for (const be of Object.keys(BEBAN_DELTA)) {
      RULES.push({ minat: mi, mentor: me, beban: be, z: BASE[mi][me] + BEBAN_DELTA[be] });
    }
  }
}

// Inferensi: kekuatan aturan = min(keanggotaan), defuzzifikasi = rata-rata berbobot.
export function inferScore(minat, mentor, beban) {
  const fm = minat === null ? { rendah: 0, sedang: 1, tinggi: 0 } : fuzzify01(minat); // belum ada riwayat = netral
  const fe = fuzzify01(mentor);
  const fb = fuzzifyBeban(beban);
  let num = 0;
  let den = 0;
  for (const r of RULES) {
    const w = Math.min(fm[r.minat], fe[r.mentor], fb[r.beban]);
    if (w > 0) { num += w * r.z; den += w; }
  }
  return den === 0 ? 0 : Math.max(0, Math.min(100, num / den));
}

// ---- Penyiapan data ----
const norm = (s) => String(s || '').trim().toLowerCase();
const mentorOfClass = (c) => (c.expand && c.expand.mentor) || null;

// classes     : daftar kelas (expand=mentor)
// enrollments : pendaftaran siswa (expand=class)
// userId      : id siswa (kelas milik sendiri tidak direkomendasikan)
export function recommend(classes, enrollments, userId, limit = 5) {
  const list = Array.isArray(classes) ? classes : [];
  const enr = Array.isArray(enrollments) ? enrollments : [];
  const taken = new Set(enr.map((e) => e.class));
  const cats = enr.map((e) => norm(e.expand && e.expand.class && e.expand.class.category)).filter(Boolean);
  const active = enr.filter((e) => (e.progress || 0) < 100).length;
  const candidates = list.filter((c) => !taken.has(c.id) && c.mentor !== userId);
  const maxPts = Math.max(0, ...list.map((c) => (mentorOfClass(c) ? mentorOfClass(c).credibility_points || 0 : 0)));

  const out = candidates.map((c) => {
    const cat = norm(c.category);
    const minat = enr.length === 0 ? null : (cat ? cats.filter((x) => x === cat).length / enr.length : 0);
    const m = mentorOfClass(c);
    const pts = m ? m.credibility_points || 0 : 0;
    const mentor = maxPts > 0 ? pts / maxPts : 0;
    const beban = active + (c.lesson_count || 0) / 5;
    const score = Math.round(inferScore(minat, mentor, beban));
    const reasons = [];
    if (minat !== null && minat >= 0.5) reasons.push('Sesuai minatmu');
    if (mentor >= 0.7 && pts > 0) reasons.push('Mentor berpoin tinggi');
    if (beban <= 3) reasons.push('Beban belajarmu masih ringan');
    if (beban >= 6) reasons.push('Sedang banyak kelas, ambil pelan-pelan');
    if (reasons.length === 0) reasons.push('Kelas baru untuk memperluas wawasan');
    return { item: c, score, reasons };
  });
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
