import { summarizeEnrollments, summarizeMentorClasses, lessonsProgress, mentorOf } from '../src/utils/stats';

test('summarizeEnrollments: aktif, selesai, dan rata-rata', () => {
  const r = summarizeEnrollments([{ progress: 100 }, { progress: 50 }, { progress: 0 }]);
  expect(r).toEqual({ total: 3, active: 2, done: 1, average: 50 });
});

test('summarizeEnrollments aman untuk data kosong atau null', () => {
  expect(summarizeEnrollments(null)).toEqual({ total: 0, active: 0, done: 0, average: 0 });
  expect(summarizeEnrollments([{}]).average).toBe(0);
});

test('summarizeMentorClasses menjumlah peserta dan selesai', () => {
  const r = summarizeMentorClasses([
    { participant_count: 3, completed_count: 1 },
    { participant_count: 2 },
    {},
  ]);
  expect(r).toEqual({ courses: 3, participants: 5, completed: 1 });
});

test('lessonsProgress: null bila jumlah materi tidak diketahui, dibatasi total', () => {
  expect(lessonsProgress({}, { id: 'c' })).toBeNull();
  expect(lessonsProgress({ completed_lessons: ['a', 'b'] }, { lesson_count: 5 })).toEqual({ done: 2, total: 5 });
  expect(lessonsProgress({ completed_lessons: ['a', 'b', 'c'] }, { lesson_count: 2 })).toEqual({ done: 2, total: 2 });
  expect(lessonsProgress({}, { lesson_count: 0 })).toEqual({ done: 0, total: 0 });
});

test('mentorOf membaca expand.mentor', () => {
  expect(mentorOf({ expand: { mentor: { name: 'A' } } }).name).toBe('A');
  expect(mentorOf({})).toBeNull();
  expect(mentorOf(null)).toBeNull();
});
