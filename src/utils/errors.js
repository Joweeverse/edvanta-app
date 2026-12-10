// Menerjemahkan respons galat PocketBase menjadi pesan yang jelas bagi pengguna.
// PocketBase mengirim pesan umum (mis. "Failed to create record.") dan alasan per field di `data`.

const FIELD = {
  email: 'Email', password: 'Password', passwordConfirm: 'Konfirmasi password', name: 'Nama',
  title: 'Judul', description: 'Deskripsi', category: 'Kategori', content: 'Isi materi',
  passing_score: 'Nilai minimum', questions: 'Soal', role: 'Peran', portfolio_url: 'Tautan portofolio',
};

function fieldMessage(field, err) {
  const label = FIELD[field] || field;
  const code = (err && err.code) || '';
  if (field === 'email' && code === 'validation_not_unique') return 'Email sudah terdaftar, silakan masuk atau gunakan email lain';
  if (code === 'validation_invalid_email' || (field === 'email' && code === 'validation_is_email')) return 'Format email tidak valid';
  if (field === 'passwordConfirm' && code === 'validation_values_mismatch') return 'Konfirmasi password tidak sama';
  if (field === 'password' && /length|min_text|out_of_range/.test(code)) return 'Password harus 8 sampai 71 karakter';
  if (code === 'validation_required') return `${label} wajib diisi`;
  if (code === 'validation_not_unique') return `${label} sudah dipakai`;
  if (/length|out_of_range|min_text|max_text/.test(code)) return `Panjang ${label.toLowerCase()} tidak sesuai`;
  return `${label}: ${(err && err.message) || 'tidak valid'}`;
}

// Pesan umum PocketBase (bahasa Inggris) yang diganti; pesan dari hook kita sudah berbahasa Indonesia.
const GENERIC = [
  [/^Failed to authenticate/i, 'Email atau password salah'],
  [/requires valid record authorization token|invalid or expired token/i, 'Sesi berakhir, silakan masuk lagi'],
  [/^The requested resource wasn't found/i, 'Data tidak ditemukan'],
  [/^Something went wrong/i, 'Terjadi kesalahan di server, coba lagi nanti'],
  [/^Failed to (create|update) record/i, 'Data tidak dapat disimpan, periksa kembali isian Anda'],
  [/^Failed to delete record/i, 'Data tidak dapat dihapus'],
  [/(?:^The authorized record is not allowed)|(?:not allowed to perform this request)|(?:Only superusers)/i, 'Anda tidak memiliki akses untuk tindakan ini'],
  [/^Too many requests/i, 'Terlalu banyak permintaan, tunggu sebentar lalu coba lagi'],
];

export function errorMessage(data, status) {
  const fields = data && data.data && typeof data.data === 'object' ? Object.entries(data.data) : [];
  if (fields.length > 0) return fields.map(([f, e]) => fieldMessage(f, e)).join('\n');
  const raw = (data && (data.error || data.message)) || '';
  for (const [re, msg] of GENERIC) if (re.test(raw)) return msg;
  if (raw) return raw;
  if (status === 401) return 'Sesi berakhir, silakan masuk lagi';
  if (status === 403) return 'Anda tidak memiliki akses untuk tindakan ini';
  if (status === 404) return 'Data tidak ditemukan';
  if (status === 429) return 'Terlalu banyak permintaan, tunggu sebentar lalu coba lagi';
  if (status >= 500) return 'Terjadi kesalahan di server, coba lagi nanti';
  return `Permintaan gagal (${status})`;
}