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
