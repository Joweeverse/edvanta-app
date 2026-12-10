# Edvanta (aplikasi mobile)

Aplikasi React Native (Expo SDK 58) untuk Edvanta, kelas digital Tugas Besar II3160 TST × II3140 PAWM, kelompok K02.
Siswa mendaftar ke kelas, membaca materi berurutan, mengerjakan kuis yang dinilai server, berdiskusi, dan mengunduh sertifikat PDF.
Mentor membuat kelas, materi, dan kuis, lalu memantau statistik kelas. Tab Jelajah menampilkan data dua kelompok lain:
jalur belajar sejarah (Kiwi) serta pencarian kota dan buku frasa (LingoGo).

Fitur gabungan **Kelas Bahasa Wisata** (Jelajah → kota → Buku Frasa → Buka Kelas Bahasa Wisata) menyatukan frasa LingoGo,
kelas mentor Edvanta yang terkait, dan bab sejarah Kiwi tentang kota itu. Siswa berlatih kuis frasa yang dibuat otomatis;
mentor dapat mengimpor paket itu menjadi materi dan kuis di kelasnya sendiri.

## Unduh APK

Rilis terbaru: https://github.com/Joweeverse/edvanta-app/releases

Pasang berkas `.apk` di ponsel Android (izinkan instalasi dari sumber tidak dikenal). APK memakai URL HTTPS:

| Layanan | URL |
| --- | --- |
| Layanan inti Edvanta (STB) | https://edvanta.stei.site/api |
| Dokumentasi API | https://edvanta.stei.site/api/docs/ |
| Layanan integrasi (di luar STB, Vercel) | https://edvanta-integrasi.vercel.app |

## Akun demo

Akun berikut sudah terdaftar di layanan inti Edvanta dan dapat dipakai selama server (STB) menyala.
Kata sandi ini khusus untuk demo dan tidak dipakai di layanan lain.

| Peran | Email | Kata sandi | Isi akun |
| --- | --- | --- | --- |
| Mentor | `mentor.uji@example.com` | `12345678` | Kelas "Uji Laporan" berisi 3 materi dan kuis, termasuk materi hasil impor Kelas Bahasa Wisata Surabaya |
| Siswa (sudah berprogres) | `siswa4@example.com` | `12345678` | Terdaftar di kelas "Uji Laporan", sudah menyelesaikan materi dan memiliki sertifikat |
| Siswa (baru) | `siswa.demo@example.com` | `12345678` | Belum mendaftar kelas, untuk mencoba alur dari awal |

Alur yang disarankan:

1. Masuk sebagai **siswa baru**, buka tab Kelas, daftar ke "Uji Laporan", baca materi 1, lalu kerjakan kuisnya.
2. Masuk sebagai **siswa berprogres** untuk melihat Kelas Saya, progres, dan unduhan sertifikat.
3. Masuk sebagai **mentor** untuk melihat Kelas Diampu, statistik, poin kredibilitas, dan balasan diskusi privat.
4. Di tab Jelajah (akun mana saja): cari kota, misalnya "Surabaya" atau "Medan", buka Buku Frasa, lalu tekan
   **Buka Kelas Bahasa Wisata**. Dengan akun mentor, paket itu dapat diimpor sebagai materi baru di kelas.

Data Kiwi dan LingoGo hanya tampil saat layanan kelompok tersebut aktif. Bila salah satunya mati, aplikasi
menampilkan pesan dengan tombol Coba lagi atau data salinan terakhir.

## Menjalankan dari kode

Butuh Node.js 18+ dan aplikasi Expo Go atau emulator Android.

```
npm install
cp .env.example .env
npx expo start
```

Variabel di `.env`:

- `EXPO_PUBLIC_API_URL`: URL layanan inti Edvanta
- `EXPO_PUBLIC_INTEGRASI_URL`: URL layanan integrasi

Aplikasi tidak menyimpan kunci API kelompok lain. Kunci mitra hanya ada di server layanan integrasi.

## Pengujian

```
npm test
```

Jest menguji validasi formulir, ApiService (header, galat server dan jaringan, kuis, sertifikat), pemetaan data mitra,
jalur cadangan integrasi (layanan integrasi → gateway STB → salinan data di ponsel), statistik dan direktori mentor,
Kelas Bahasa Wisata (pemetaan paket, penilaian latihan, impor ke kelas mentor), rekomendasi fuzzy logic,
foto profil, dan pemilihan huruf.

## Build APK

```
eas build -p android --profile preview
```

Profil `preview` di `eas.json` menghasilkan APK dan mengisi kedua URL di atas.

## Struktur

- `src/screens`: 22 layar (Kelas Bahasa Wisata, Login, Daftar, Beranda, Kelas, Kelas Saya, Kelas Diampu, Detail Kelas, Materi, Kuis, Diskusi, Jelajah, Buku Frasa, Profil, dll.)
- `src/navigation/AppNavigator.js`: navigasi stack + tab bawah, tab berbeda untuk siswa dan mentor
- `src/context`: `AuthContext` (sesi login, token di SecureStore) dan `FavoritContext`
- `src/services/ApiService.js`: pemanggilan API Edvanta (Bearer token, timeout 15 detik, pesan galat yang jelas)
- `src/services/PartnerService.js`: data Kiwi dan LingoGo lewat layanan integrasi, dengan jalur cadangan dan cache di ponsel
- `src/utils`: Kelas Bahasa Wisata (`kelasWisata.js`), validasi, rekomendasi fuzzy (Sugeno, 27 aturan), pemetaan data mitra, sertifikat
- `assets`: ikon aplikasi, ikon adaptif Android, dan gambar splash
- `__tests__`: pengujian Jest