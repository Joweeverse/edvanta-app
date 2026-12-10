import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Alert, Linking } from 'react-native';
import { Button, colors, fonts, Loading, ErrorState } from '../components/ui';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Partner from '../services/PartnerService';
import * as Api from '../services/ApiService';
import { scorePractice, importToClass } from '../utils/kelasWisata';

// Kelas Bahasa Wisata: paket belajar satu kota hasil gabungan LingoGo (frasa), Edvanta (kelas), dan Kiwi (sejarah).
// Siswa berlatih kuisnya; mentor dapat mengimpornya menjadi materi dan kuis di kelas miliknya.
export default function KelasWisataScreen({ route, navigation }) {
  const { code, lang } = route.params;
  const { session } = useAuth();
  const isMentor = session.user.role === 'mentor';
  const { loading, error, data, reload } = useAsync(
    () => Partner.getKelasWisata(session.token, code, lang),
    [code, lang, session.token]
  );
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (loading && !data) return <Loading label="Menyusun kelas bahasa wisata..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const questions = data.quiz.questions;
  const check = () => {
    if (questions.some((_, i) => answers[i] === undefined)) {
      Alert.alert('Belum lengkap', 'Jawab semua pertanyaan dulu.');
      return;
    }
    setResult(scorePractice(questions, questions.map((_, i) => answers[i])));
  };
  const retry = () => { setAnswers({}); setResult(null); };
  // Detail Kelas butuh data kelas lengkap, jadi diambil dulu dari Edvanta.
  const openClass = async (c) => {
    try {
      navigation.navigate('ClassDetail', { classItem: await Api.getClass(session.token, c.id) });
    } catch (e) {
      Alert.alert('Gagal membuka kelas', e.message);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={card}>
        <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12 }}>KELAS BAHASA WISATA</Text>
        <Text style={h1}>{data.city.name}</Text>
        <Text style={{ color: colors.muted }}>
          {data.city.province} · Bahasa {data.language.name} · {data.phraseCount} frasa
        </Text>
        {Partner.getLastSource() === 'cache' ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>Menampilkan data tersimpan terakhir (layanan sedang tidak terjangkau).</Text>
        ) : null}
      </View>

      {isMentor ? <ImportBox paket={data} navigation={navigation} /> : null}

      <View style={{ gap: 10 }}>
        <Text style={h2}>Latihan kuis</Text>
        {questions.length === 0 ? <Text style={{ color: colors.muted }}>Frasa kota ini belum cukup untuk membuat kuis.</Text> : null}
        {questions.map((q, qi) => (
          <View key={qi} style={[card, { gap: 8 }]}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{qi + 1}. {q.question}</Text>
            {q.options.map((opt, oi) => {
              const picked = answers[qi] === oi;
              const right = result && oi === q.answer;
              const wrong = result && picked && oi !== q.answer;
              return (
                <TouchableOpacity key={oi} disabled={!!result} onPress={() => setAnswers({ ...answers, [qi]: oi })}
                  accessibilityRole="radio" accessibilityState={{ checked: picked }}
                  style={{ padding: 10, borderRadius: 8, borderWidth: 1,
                    borderColor: right ? colors.ok : wrong ? colors.error : picked ? colors.primary : colors.border,
                    backgroundColor: right ? colors.okBg : wrong ? colors.errorBg : picked ? colors.selectedBg : colors.card }}>
                  <Text style={{ color: colors.text }}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
        {questions.length > 0 && !result ? <Button title="Periksa jawaban" onPress={check} /> : null}
        {result ? (
          <View style={{ backgroundColor: result.passed ? colors.okBg : colors.errorBg, padding: 14, borderRadius: 10, gap: 8 }}>
            <Text style={{ fontWeight: '800', fontSize: 17, color: result.passed ? colors.ok : colors.error }}>
              Nilai {result.score}: benar {result.correct} dari {result.total}
            </Text>
            <Button title="Ulangi latihan" onPress={retry} secondary />
          </View>
        ) : null}
      </View>

      <View style={{ gap: 8 }}>
        <Text style={h2}>Kelas Edvanta terkait</Text>
        {data.classes.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada kelas mentor tentang kota atau bahasa ini.</Text> : null}
        {data.classes.map((c) => (
          <TouchableOpacity key={c.id} style={card} accessibilityRole="button"
            onPress={() => openClass(c)}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{c.title}</Text>
            <Text style={{ color: colors.muted }}>{[c.category, c.mentor].filter(Boolean).join(' · ')}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ gap: 8 }}>
        <Text style={h2}>Sejarah terkait</Text>
        {data.history.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada bab sejarah yang menyebut kota atau provinsi ini.</Text> : null}
        {data.history.map((h, i) => (
          <TouchableOpacity key={i} style={card} disabled={!h.videoUrl} onPress={() => h.videoUrl && Linking.openURL(h.videoUrl)}>
            <Text style={{ fontWeight: '700', color: colors.text }}>{h.title}</Text>
            <Text style={{ color: colors.muted }}>{h.era}{h.videoUrl ? ' · ketuk untuk menonton video' : ''}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
        Sumber: frasa LingoGo, sejarah Kiwi (TheHistoryOfIndonesia), kelas Edvanta. Disusun oleh layanan integrasi Edvanta.
      </Text>
    </ScrollView>
  );
}

// Khusus mentor: pilih kelas sendiri, lalu paket diimpor sebagai materi baru + kuis.
function ImportBox({ paket, navigation }) {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const { loading, error, data: classes, reload } = useAsync(
    () => (open ? Api.getMyClasses(session.token, session.user.id) : Promise.resolve([])),
    [open, session.token]
  );

  const doImport = async (cls) => {
    setBusyId(cls.id);
    try {
      const r = await importToClass(Api, session.token, cls.id, paket);
      Alert.alert('Berhasil', `Materi ke-${r.order} "${r.lesson.title}"${r.quiz ? ' beserta kuisnya' : ''} ditambahkan ke ${cls.title}.`, [
        { text: 'Tutup' },
        { text: 'Buka kelas', onPress: () => navigation.navigate('MentorClass', { classItem: cls }) },
      ]);
    } catch (e) {
      Alert.alert('Gagal mengimpor', e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={[card, { gap: 10, borderColor: colors.primary }]}>
      <Text style={{ fontWeight: '700', color: colors.text }}>Jadikan materi di kelas Anda</Text>
      <Text style={{ color: colors.muted }}>
        Frasa ditambahkan sebagai materi baru di urutan terakhir, lengkap dengan {paket.quiz.questions.length} soal kuis.
      </Text>
      {!open ? <Button title="Pilih kelas" onPress={() => setOpen(true)} secondary /> : null}
      {open && loading ? <Text style={{ color: colors.muted }}>Memuat kelas Anda...</Text> : null}
      {open && error ? <Text style={{ color: colors.error }} onPress={reload}>{error} (ketuk untuk coba lagi)</Text> : null}
      {open && !loading && !error && classes && classes.length === 0 ? (
        <Text style={{ color: colors.muted }}>Anda belum punya kelas. Buat kelas dulu di tab Kelas Diampu.</Text>
      ) : null}
      {open && classes ? classes.map((c) => (
        <Button key={c.id} title={busyId === c.id ? 'Mengimpor...' : c.title} disabled={!!busyId} onPress={() => doImport(c)} />
      )) : null}
    </View>
  );
}

const card = { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 4 };
const h1 = { fontFamily: fonts.title, fontSize: 24, fontWeight: '700', color: colors.text };
const h2 = { fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text };
