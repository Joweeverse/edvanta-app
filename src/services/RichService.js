import { API_URL } from '../config';
import { getJson } from './http';

// Daftar kelas beserta data mentor (nama, foto, poin) lewat expand=mentor.
export async function getClassesRich(token) {
  const d = await getJson(`${API_URL}/classes?perPage=100&sort=-created&expand=mentor`, token);
  return (d && d.items) || [];
}

// Pendaftaran siswa beserta kelas dan mentornya (expand bertingkat).
export async function getMyEnrollmentsRich(token, userId) {
  const filter = encodeURIComponent(`user="${userId}"`);
  const d = await getJson(`${API_URL}/enrollments?filter=${filter}&expand=class.mentor&perPage=100`, token);
  return (d && d.items) || [];
}

// Kelas milik satu mentor (untuk mentor sendiri, hasilnya memuat jumlah peserta dan lulus).
export async function getMentorClasses(token, mentorId) {
  const filter = encodeURIComponent(`mentor="${mentorId}"`);
  const d = await getJson(`${API_URL}/classes?filter=${filter}&sort=-created&perPage=100`, token);
  return (d && d.items) || [];
}
