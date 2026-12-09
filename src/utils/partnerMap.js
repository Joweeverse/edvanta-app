// Pemetaan respons layanan mitra ke bentuk yang dipakai layar.
// Bentuk respons mengikuti dokumentasi OpenAPI/README masing-masing kelompok.
// Semua fungsi toleran: field yang hilang diganti nilai aman, tidak melempar error.

const str = (v) => (v === null || v === undefined ? '' : String(v));

// TheHistoryOfIndonesia: GET /public/learning-path
export function mapLearningPath(json) {
  const eras = (Array.isArray(json && json.data) ? json.data : []).map((e) => ({
    id: str(e.id),
    title: str(e.title || e.name) || `Era ${str(e.id)}`,
    subtitle: str(e.description || e.summary),
    chapters: (Array.isArray(e.chapters) ? e.chapters : []).map((c) => ({
      id: str(c.id),
      step: c.step,
      title: str(c.title),
      summary: str(c.summary),
      videoUrl: c.videoUrl ? str(c.videoUrl) : null,
    })),
  }));
  const total = eras.reduce((n, e) => n + e.chapters.length, 0);
  return { totalChapters: (json && json.totalChapters) || total, eras };
}

// LingoGo: GET /cities?q=
export function mapCities(json) {
  const items = Array.isArray(json && json.items) ? json.items : [];
  return items.map((c) => ({
    code: str(c.code),
    name: str(c.name),
    type: str(c.type),
    province: str(c.province && c.province.name),
    language: str(c.languages && c.languages[0] && c.languages[0].name),
  }));
}

// LingoGo: GET /cities/{code}/phrasebook
export function mapPhrasebook(json) {
  const j = json || {};
  const lang = j.language || {};
  return {
    city: {
      code: str(j.city && j.city.code),
      name: str(j.city && j.city.name),
      province: str(j.city && j.city.province && j.city.province.name),
    },
    language: {
      code: str(lang.code),
      name: str(lang.name),
      nativeName: str(lang.native_name),
      approximate: Boolean(lang.is_approximate),
    },
    languages: (Array.isArray(j.available_languages) ? j.available_languages : []).map((l) => ({
      code: str(l.code),
      name: str(l.name),
    })),
    categories: (Array.isArray(j.categories) ? j.categories : []).map((c) => ({
      code: str(c.code),
      name: str(c.name),
      phrases: (Array.isArray(c.phrases) ? c.phrases : []).map((p) => ({
        key: str(p.key),
        text: str(p.text),
        pronunciation: str(p.pronunciation && p.pronunciation.guide),
        meaning: str(p.meaning && p.meaning.text),
      })),
    })),
  };
}

// Layanan integrasi Edvanta: GET /api/integrasi/kelas-wisata/{kode}
export function mapKelasWisata(json) {
  const j = json || {};
  const kuis = j.kuis || {};
  return {
    city: { code: str(j.kota && j.kota.code), name: str(j.kota && j.kota.name), province: str(j.kota && j.kota.province) },
    language: { code: str(j.bahasa && j.bahasa.code), name: str(j.bahasa && j.bahasa.name) },
    phraseCount: Number(j.jumlahFrasa) || 0,
    lesson: { title: str(j.materi && j.materi.title), content: str(j.materi && j.materi.content) },
    quiz: {
      title: str(kuis.title) || 'Kuis frasa',
      passing_score: Number(kuis.passing_score) || 60,
      questions: (Array.isArray(kuis.questions) ? kuis.questions : [])
        .filter((q) => q && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answer))
        .map((q) => ({ question: str(q.question), options: q.options.map(str), answer: q.answer })),
    },
    classes: (Array.isArray(j.kelasTerkait) ? j.kelasTerkait : []).map((c) => ({
      id: str(c.id), title: str(c.title), category: str(c.category), mentor: str(c.mentor),
    })),
    history: (Array.isArray(j.sejarahTerkait) ? j.sejarahTerkait : []).map((h) => ({
      era: str(h.era), step: h.step, title: str(h.title), videoUrl: h.videoUrl ? str(h.videoUrl) : null,
    })),
    sources: j.sumber || {},
  };
}

