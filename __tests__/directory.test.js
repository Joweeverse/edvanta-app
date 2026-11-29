import { categoriesOf, filterClasses, rankMentors, topMentors, filterMentors, initials, mentorNameOf } from '../src/utils/directory';

const CLASSES = [
  { id: '1', title: 'Dasar UI', category: 'Design', expand: { mentor: { name: 'Claudia' } } },
  { id: '2', title: 'React Native', category: 'Programming', expand: { mentor: { name: 'Johanes' } } },
  { id: '3', title: 'Figma Lanjut', category: 'design', expand: { mentor: { name: 'Johanes' } } },
  { id: '4', title: 'Tanpa Kategori', category: '' },
];

test('categoriesOf: unik, tanpa membedakan huruf, abaikan kosong', () => {
  expect(categoriesOf(CLASSES)).toEqual(['Design', 'Programming']);
  expect(categoriesOf(null)).toEqual([]);
});

test('filterClasses: kategori terpilih', () => {
  expect(filterClasses(CLASSES, { category: 'design' }).map((c) => c.id)).toEqual(['1', '3']);
});

test('filterClasses: teks mencocokkan judul, kategori, dan nama mentor', () => {
  expect(filterClasses(CLASSES, { query: 'react' }).map((c) => c.id)).toEqual(['2']);
  expect(filterClasses(CLASSES, { query: 'programming' }).map((c) => c.id)).toEqual(['2']);
  expect(filterClasses(CLASSES, { query: 'johanes' }).map((c) => c.id)).toEqual(['2', '3']);
});

test('filterClasses: teks dan kategori digabung', () => {
  expect(filterClasses(CLASSES, { query: 'johanes', category: 'Design' }).map((c) => c.id)).toEqual(['3']);
  expect(filterClasses(CLASSES, { query: 'zzz' })).toEqual([]);
});

test('mentorNameOf aman bila tanpa expand', () => {
  expect(mentorNameOf(CLASSES[3])).toBe('');
});

const MENTORS = [
  { id: 'a', name: 'Budi', credibility_points: 10 },
  { id: 'b', name: 'Claudia', credibility_points: 105 },
  { id: 'c', name: 'Andi', credibility_points: 10 },
  { id: 'd', name: 'Dewi' },
];

test('rankMentors: poin terbanyak dulu, seri urut nama, poin kosong dianggap 0', () => {
  const r = rankMentors(MENTORS);
  expect(r.map((m) => m.name)).toEqual(['Claudia', 'Andi', 'Budi', 'Dewi']);
  expect(r.map((m) => m.rank)).toEqual([1, 2, 3, 4]);
  expect(r[3].points).toBe(0);
});

test('topMentors mengambil 3 teratas dan tahan data lebih sedikit', () => {
  expect(topMentors(MENTORS)).toHaveLength(3);
  expect(topMentors([MENTORS[0]])).toHaveLength(1);
  expect(topMentors(null)).toEqual([]);
});

test('filterMentors mencari nama atau bio', () => {
  const r = rankMentors([{ id: '1', name: 'Budi', bio: 'ahli React' }, { id: '2', name: 'Sari', bio: '' }]);
  expect(filterMentors(r, 'react').map((m) => m.id)).toEqual(['1']);
  expect(filterMentors(r, '')).toHaveLength(2);
});

test('initials', () => {
  expect(initials('Claudia Melati Krid')).toBe('CM');
  expect(initials('')).toBe('?');
});
