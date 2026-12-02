import { Platform } from 'react-native';

// Palet biru bersih (arah visual SkillSpace): latar putih kebiruan, primer biru, aksen biru tua.
export const colors = {
  bg: '#F3F6FC',
  card: '#FFFFFF',
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  accent: '#0B2A6F',     // biru tua (kartu sambutan, judul penting)
  text: '#0F1B33',
  muted: '#5C6B85',
  border: '#DCE5F5',
  ok: '#16A34A',
  okBg: '#E7F6EC',
  error: '#D93025',
  errorBg: '#FDECEA',
  selectedBg: '#E6EEFF',
};

// Plus Jakarta Sans (huruf rancangan Jakarta). Nama keluarga mengikuti paket @expo-google-fonts.
// fontWeight tidak memilih berkas huruf di Android, jadi setiap bobot punya nama sendiri.
export const FONT = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const fonts = {
  title: FONT.bold,
  body: FONT.regular,
  // Dipakai bila ingin tetap serif di tempat tertentu (mis. sertifikat PDF memakai Georgia di HTML sendiri).
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
};

// Warna banner kartu kelas berdasarkan kategori (tanpa gambar, jadi tetap rapi).
const BANNERS = ['#2563EB', '#0B2A6F', '#0EA5E9', '#4F46E5', '#0F766E'];
export function bannerColor(seed = '') {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 997;
  return BANNERS[h % BANNERS.length];
}
