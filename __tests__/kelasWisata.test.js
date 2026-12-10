import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Partner from '../src/services/PartnerService';
import { mapKelasWisata } from '../src/utils/partnerMap';
import { scorePractice, importToClass } from '../src/utils/kelasWisata';

const PAKET = {
  kota: { code: '3578', name: 'Surabaya', province: 'Jawa Timur' },
  bahasa: { code: 'jv_ID', name: 'Jawa' },
  jumlahFrasa: 6,
  materi: { title: 'Frasa wisata Surabaya (Jawa)', content: '- Matur nuwun: Terima kasih' },
  kuis: { title: 'Kuis frasa Jawa', passing_score: 60, questions: [
    { question: 'Apa arti "Matur nuwun"?', options: ['Permisi', 'Terima kasih'], answer: 1 },
    { question: 'Apa arti "Sugeng enjing"?', options: ['Selamat pagi', 'Minum', 'Permisi'], answer: 0 },
    { question: 'rusak', options: ['satu'], answer: 0 },
  ] },
  kelasTerkait: [{ id: 'k1', title: 'Bahasa Jawa untuk Pemula', category: 'Bahasa', mentor: 'Bu Sari' }],
  sejarahTerkait: [{ era: 'Hindu-Buddha', step: 1, title: 'Majapahit', videoUrl: 'https://youtu.be/x' }],
  sumber: { lingogo: 'MISS', kiwi: 'HIT', edvanta: 'ok' },
};
const ok = (body) => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify(body)) });
const fail = (status) => Promise.resolve({ ok: false, status, text: () => Promise.resolve('') });
beforeEach(async () => { global.fetch = jest.fn(); await AsyncStorage.clear(); });

test('mapKelasWisata memetakan paket dan membuang soal yang tidak valid', () => {
  const p = mapKelasWisata(PAKET);
  expect(p.city.name).toBe('Surabaya');
  expect(p.quiz.questions).toHaveLength(2);
  expect(p.classes[0]).toEqual({ id: 'k1', title: 'Bahasa Jawa untuk Pemula', category: 'Bahasa', mentor: 'Bu Sari' });
  expect(p.history[0].title).toBe('Majapahit');
  expect(mapKelasWisata(null).quiz.questions).toEqual([]);
});

test('getKelasWisata hanya memakai layanan integrasi (tidak ada di gateway STB)', async () => {
  fetch.mockReturnValueOnce(ok(PAKET));
  const p = await Partner.getKelasWisata('TOK', '3578', 'jv_ID');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/integrasi\/kelas-wisata\/3578\?soal=5&lang=jv_ID$/);
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer TOK');
  expect(p.quiz.questions).toHaveLength(2);
});

test('layanan integrasi mati -> memakai paket tersimpan, tanpa mencoba gateway', async () => {
  fetch.mockReturnValueOnce(ok(PAKET));
  await Partner.getKelasWisata('T', '3578');
  fetch.mockImplementation(() => fail(502));
  const p = await Partner.getKelasWisata('T', '3578');
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(p.city.name).toBe('Surabaya');
  expect(Partner.getLastSource()).toBe('cache');
});

test('scorePractice menghitung nilai dan kelulusan (batas 60)', () => {
  const qs = mapKelasWisata(PAKET).quiz.questions;
  expect(scorePractice(qs, [1, 0])).toEqual({ correct: 2, total: 2, score: 100, passed: true });
  expect(scorePractice(qs, [0, 0])).toEqual({ correct: 1, total: 2, score: 50, passed: false });
  expect(scorePractice([], []).score).toBe(0);
});

test('importToClass menambah materi di urutan terakhir lalu kuisnya', async () => {
  const api = {
    getLessons: jest.fn().mockResolvedValue([{ order: 1 }, { order: 3 }]),
    createLesson: jest.fn().mockResolvedValue({ id: 'L9', title: 'Frasa wisata Surabaya (Jawa)' }),
    createQuiz: jest.fn().mockResolvedValue({ id: 'Q9' }),
  };
  const paket = mapKelasWisata(PAKET);
  const r = await importToClass(api, 'T', 'C1', paket);
  expect(r.order).toBe(4);
  expect(api.createLesson).toHaveBeenCalledWith('T', 'C1', 4, { title: paket.lesson.title, content: paket.lesson.content });
  expect(api.createQuiz).toHaveBeenCalledWith('T', 'L9', paket.quiz);
  expect(r.quiz.id).toBe('Q9');
});

test('importToClass tanpa soal hanya membuat materi', async () => {
  const api = { getLessons: jest.fn().mockResolvedValue([]), createLesson: jest.fn().mockResolvedValue({ id: 'L1' }), createQuiz: jest.fn() };
  const paket = { ...mapKelasWisata(PAKET), quiz: { title: 'x', passing_score: 60, questions: [] } };
  const r = await importToClass(api, 'T', 'C1', paket);
  expect(r.order).toBe(1); expect(api.createQuiz).not.toHaveBeenCalled(); expect(r.quiz).toBeNull();
});

test('layar Kelas Bahasa Wisata dan navigasi dapat dimuat', () => {
  expect(typeof require('../src/screens/KelasWisataScreen').default).toBe('function');
  expect(typeof require('../src/screens/PhrasebookScreen').default).toBe('function');
  expect(typeof require('../src/navigation/AppNavigator').default).toBe('function');
});
