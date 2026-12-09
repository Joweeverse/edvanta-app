// Alamat API sendiri. Saat build APK, nilainya datang dari eas.json (profile preview).
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://edvanta.stei.site/api';

// Layanan kelompok lain (Kiwi dan LingoGo) dipanggil lewat layanan integrasi di luar STB.
// Alamatnya diatur di PartnerService (EXPO_PUBLIC_INTEGRASI_URL); kunci mitra tidak pernah ada di aplikasi.
