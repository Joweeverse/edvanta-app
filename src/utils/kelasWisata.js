// Logika Kelas Bahasa Wisata di aplikasi: menilai latihan kuis dan mengimpor paket ke kelas mentor.

// Latihan siswa dinilai di ponsel (bukan kuis resmi kelas, jadi tidak dikirim ke server).
export function scorePractice(questions, answers) {
  const total = questions.length;
  const correct = questions.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
  const score = total ? Math.round((correct * 100) / total) : 0;
  return { correct, total, score, passed: score >= 60 };
}

// Mentor: jadikan paket sebagai materi baru (urutan terakhir) + kuisnya di kelas miliknya.
// api berisi getLessons, createLesson, createQuiz (ApiService), dipisah agar mudah diuji.
export async function importToClass(api, token, classId, paket) {
  const lessons = await api.getLessons(token, classId);
  const order = lessons.reduce((m, l) => Math.max(m, Number(l.order) || 0), 0) + 1;
  const lesson = await api.createLesson(token, classId, order, { title: paket.lesson.title, content: paket.lesson.content });
  let quiz = null;
  if (paket.quiz.questions.length > 0) {
    quiz = await api.createQuiz(token, lesson.id, paket.quiz);
  }
  return { lesson, quiz, order };
}
