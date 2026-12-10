import { mapLearningPath, mapCities, mapPhrasebook } from '../src/utils/partnerMap';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Partner from '../src/services/PartnerService';

const ok = (body) => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify(body)) });
const fail = (status, body) => Promise.resolve({ ok: false, status, text: () => Promise.resolve(body ? JSON.stringify(body) : '') });
// Tiap tes mulai dari ponsel tanpa salinan data, agar cache dari tes lain tidak ikut terpakai.
beforeEach(async () => { global.fetch = jest.fn(); await AsyncStorage.clear(); });

// Contoh respons disusun dari dokumentasi masing-masing kelompok.
const PATH = { totalEras: 1, totalChapters: 1, data: [{ id: 1, title: 'Kerajaan Hindu-Buddha',
  chapters: [{ id: 1, step: 1, title: 'Kutai', summary: 'Ringkasan', videoUrl: 'https://youtu.be/x' }] }] };
const BOOK = { city: { code: '3578', name: 'Surabaya', province: { code: '35', name: 'Jawa Timur' } },
  language: { code: 'jv_ID', name: 'Jawa', native_name: 'Basa Jawa', is_approximate: false },
  available_languages: [{ code: 'jv_ID', name: 'Jawa' }, { code: 'mad_ID', name: 'Madura' }],
  categories: [{ code: 'greeting', name: 'Salam', phrases: [{ key: 'greet_hello', text: 'Halo',
    pronunciation: { style: 'id', guide: 'ha-lo' }, meaning: { lang: 'id', text: 'Halo' } }] }] };

test('mapLearningPath memetakan era, bab, dan video', () => {
  const r = mapLearningPath(PATH);
  expect(r.eras[0].chapters[0]).toMatchObject({ title: 'Kutai', step: 1, videoUrl: 'https://youtu.be/x' });
  expect(r.totalChapters).toBe(1);
});

test('mapLearningPath tidak error pada respons kosong', () => {
  expect(mapLearningPath(null)).toEqual({ totalChapters: 0, eras: [] });
});

test('mapCities mengambil provinsi dan bahasa utama', () => {
  const r = mapCities({ items: [{ code: '3578', name: 'Surabaya', type: 'kota', province: { name: 'Jawa Timur' }, languages: [{ name: 'Jawa' }] }] });
  expect(r[0]).toMatchObject({ code: '3578', province: 'Jawa Timur', language: 'Jawa' });
});

test('mapPhrasebook memetakan kategori dan frasa', () => {
  const r = mapPhrasebook(BOOK);
  expect(r.languages).toHaveLength(2);
  expect(r.categories[0].phrases[0]).toEqual({ key: 'greet_hello', text: 'Halo', pronunciation: 'ha-lo', meaning: 'Halo' });
});

test('getHistoryPath memakai layanan integrasi dan header Bearer', async () => {
  fetch.mockReturnValueOnce(ok(PATH));
  await Partner.getHistoryPath('TOK');
  const [url, opts] = fetch.mock.calls[0];
  expect(url).toMatch(/\/api\/integrasi\/history\/learning-path$/);
  expect(opts.headers.Authorization).toBe('Bearer TOK');
  expect(opts.headers['X-API-Key']).toBeUndefined();
});

test('searchCities mengubah 404 menjadi daftar kosong', async () => {
  fetch.mockReturnValueOnce(fail(404, { detail: 'Maaf, kota yang Anda cari tidak ada di database.' }));
  expect(await Partner.searchCities('T', 'zzz')).toEqual([]);
});

test('getPhrasebook menyertakan lang bila dipilih', async () => {
  fetch.mockReturnValueOnce(ok(BOOK));
  await Partner.getPhrasebook('T', '3578', 'mad_ID');
  expect(fetch.mock.calls[0][0]).toMatch(/\/api\/integrasi\/lingo\/cities\/3578\/phrasebook\?ui=id&pron=id&lang=mad_ID$/);
});

test('mitra mati (5xx) di kedua jalur menjadi pesan yang ramah', async () => {
  fetch.mockImplementation(() => fail(530));
  await expect(Partner.getHistoryPath('T')).rejects.toMatchObject({ status: 530, message: expect.stringMatching(/tidak aktif/) });
});

test('jaringan putus menjadi pesan yang ramah', async () => {
  fetch.mockImplementation(() => Promise.reject(new Error('network')));
  await expect(Partner.getHistoryPath('T')).rejects.toThrow('Tidak dapat terhubung ke server');
});

test('layanan integrasi mati -> memakai jalur cadangan gateway STB', async () => {
  fetch.mockReturnValueOnce(fail(502)).mockReturnValueOnce(ok(PATH));
  const r = await Partner.getHistoryPath('T');
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1][0]).toMatch(/\/partner\/history\/learning-path$/);
  expect(r.totalChapters).toBe(1);
  expect(Partner.getLastSource()).toBe('network');
});

test('kedua jalur mati -> memakai salinan data terakhir di ponsel', async () => {
  fetch.mockReturnValueOnce(ok(PATH));
  await Partner.getHistoryPath('T');
  fetch.mockImplementation(() => fail(530));
  const r = await Partner.getHistoryPath('T');
  expect(r.eras[0].chapters[0].title).toBe('Kutai');
  expect(Partner.getLastSource()).toBe('cache');
});

test('server Edvanta mati (503 EDVANTA_DOWN) diberi pesan yang tepat', async () => {
  fetch.mockImplementation(() => fail(503, { code: 'EDVANTA_DOWN', error: 'x' }));
  await expect(Partner.getHistoryPath('T')).rejects.toThrow('Server Edvanta sedang tidak dapat dihubungi');
});
