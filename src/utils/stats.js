// Ringkasan angka untuk layar Kelas Saya, Kelas Diampu, dan profil mentor.

const num = (v) => Number(v) || 0;

// Siswa: kursus aktif (belum 100%), selesai (100%), dan rata-rata progres.
export function summarizeEnrollments(enrollments) {
  const list = enrollments || [];
  const done = list.filter((e) => num(e.progress) >= 100).length;
  const avg = list.length ? Math.round(list.reduce((s, e) => s + Math.min(100, num(e.progress)), 0) / list.length) : 0;
  return { total: list.length, active: list.length - done, done, average: avg };
}

// Mentor: jumlah kelas, total peserta, dan total yang menyelesaikan (dari kolom enrich).
export function summarizeMentorClasses(classes) {
  const list = classes || [];
  return {
    courses: list.length,
    participants: list.reduce((s, c) => s + num(c.participant_count), 0),
    completed: list.reduce((s, c) => s + num(c.completed_count), 0),
  };
}

// "2 dari 5 materi" bila jumlah materi diketahui, selain itu null.
export function lessonsProgress(enrollment, cls) {
  if (!cls || cls.lesson_count === undefined || cls.lesson_count === null) return null;
  const total = num(cls.lesson_count);
  const done = Math.min(total, Array.isArray(enrollment && enrollment.completed_lessons) ? enrollment.completed_lessons.length : 0);
  return { done, total };
}

export const mentorOf = (cls) => (cls && cls.expand && cls.expand.mentor) || null;
