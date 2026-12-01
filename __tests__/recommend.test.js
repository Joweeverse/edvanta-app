import { tri, fuzzify01, fuzzifyBeban, inferScore, recommend, RULES } from '../src/utils/recommend';

test('fungsi keanggotaan: titik puncak dan batas', () => {
  expect(tri(0.5, 0.2, 0.5, 0.8)).toBe(1);
  expect(tri(0.2, 0.2, 0.5, 0.8)).toBe(0);
  expect(fuzzify01(0)).toEqual({ rendah: 1, sedang: 0, tinggi: 0 });
  expect(fuzzify01(1)).toEqual({ rendah: 0, sedang: 0, tinggi: 1 });
  expect(fuzzify01(0.5).sedang).toBe(1);
  expect(fuzzifyBeban(1).ringan).toBe(1);
  expect(fuzzifyBeban(8).berat).toBe(1);
});

test('basis aturan lengkap: 3 x 3 x 3 = 27', () => {
  expect(RULES).toHaveLength(27);
});

test('skor naik bila minat dan mentor tinggi, turun bila beban berat', () => {
  expect(inferScore(1, 1, 1)).toBe(100); // 95 + 5
  expect(inferScore(0, 0, 8)).toBe(10); // 25 - 15
  expect(inferScore(1, 1, 1)).toBeGreaterThan(inferScore(0.5, 0.5, 1));
  expect(inferScore(1, 1, 8)).toBeLessThan(inferScore(1, 1, 1));
});

test('belum ada riwayat: minat netral', () => {
  const s = inferScore(null, 0.5, 3);
  expect(s).toBeGreaterThan(40);
  expect(s).toBeLessThan(80);
});

const cls = (id, category, pts, extra = {}) => ({ id, category, title: id, mentor: 'm' + id, lesson_count: 3, expand: { mentor: { credibility_points: pts } }, ...extra });

test('recommend: kategori yang sama dan mentor kuat di urutan teratas, kelas diikuti disaring', () => {
  const classes = [cls('web2', 'Web', 10), cls('seni', 'Seni', 1), cls('web1', 'Web', 5), cls('milik', 'Web', 10, { mentor: 'u1' })];
  const enrollments = [{ class: 'web1', progress: 40, expand: { class: { category: 'Web' } } }];
  const r = recommend(classes, enrollments, 'u1');
  expect(r.map((x) => x.item.id)).toEqual(['web2', 'seni']);
  expect(r[0].score).toBeGreaterThan(r[1].score);
  expect(r[0].reasons).toContain('Sesuai minatmu');
});

test('recommend aman untuk data kosong', () => {
  expect(recommend(null, null, 'u1')).toEqual([]);
  expect(recommend([cls('a', 'X', 0)], [], 'u1')).toHaveLength(1);
});
