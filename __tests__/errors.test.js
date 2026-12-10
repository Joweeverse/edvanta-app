import { errorMessage } from '../src/utils/errors';
import * as Api from '../src/services/ApiService';

const resp = (status, body) => Promise.resolve({ ok: false, status, text: () => Promise.resolve(JSON.stringify(body)) });

test('email sudah terdaftar diterjemahkan dari detail field PocketBase', () => {
  const pb = { status: 400, message: 'Failed to create record.', data: { email: { code: 'validation_not_unique', message: 'Value must be unique.' } } };
  expect(errorMessage(pb, 400)).toBe('Email sudah terdaftar, silakan masuk atau gunakan email lain');
});

test('beberapa field gagal ditampilkan sekaligus', () => {
  const pb = { message: 'Failed to create record.', data: {
    password: { code: 'validation_length_out_of_range', message: 'Must be between 8 and 71 characters.' },
    passwordConfirm: { code: 'validation_values_mismatch', message: "Values don't match." } } };
  expect(errorMessage(pb, 400)).toBe('Password harus 8 sampai 71 karakter\nKonfirmasi password tidak sama');
});

test('pesan umum PocketBase diganti, pesan hook berbahasa Indonesia dipertahankan', () => {
  expect(errorMessage({ message: 'Failed to authenticate.', data: {} }, 400)).toBe('Email atau password salah');
  expect(errorMessage({ message: 'Failed to create record.', data: {} }, 400)).toBe('Data tidak dapat disimpan, periksa kembali isian Anda');
  expect(errorMessage({ message: 'Selesaikan materi sebelumnya terlebih dahulu' }, 403)).toBe('Selesaikan materi sebelumnya terlebih dahulu');
});

test('tanpa pesan: berdasarkan kode status', () => {
  expect(errorMessage(null, 401)).toBe('Sesi berakhir, silakan masuk lagi');
  expect(errorMessage(null, 429)).toBe('Terlalu banyak permintaan, tunggu sebentar lalu coba lagi');
  expect(errorMessage(null, 503)).toBe('Terjadi kesalahan di server, coba lagi nanti');
});

test('register dengan email terdaftar menampilkan pesan yang jelas di aplikasi', async () => {
  global.fetch = jest.fn().mockReturnValueOnce(resp(400, { message: 'Failed to create record.', data: { email: { code: 'validation_not_unique' } } }));
  await expect(Api.register({ name: 'A', email: 'a@b.id', password: '12345678', passwordConfirm: '12345678' }))
    .rejects.toThrow('Email sudah terdaftar');
});
