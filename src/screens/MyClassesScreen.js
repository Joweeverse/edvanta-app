import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Loading, ErrorState, EmptyState, Button, colors, fonts } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { StatTile } from '../components/MentorStats';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Api from '../services/ApiService';
import { getMyEnrollmentsRich } from '../services/RichService';
import { shareCertificate } from '../utils/shareCertificate';
import { summarizeEnrollments, lessonsProgress, mentorOf } from '../utils/stats';

function CourseCard({ enrollment, cls, onOpen, onCertificate, busy }) {
  const progress = Math.min(100, enrollment.progress || 0);
  const done = progress >= 100;
  const mentor = mentorOf(cls);
  const lp = lessonsProgress(enrollment, cls);
  const barColor = done ? colors.ok : colors.accent;
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: done ? colors.ok : colors.border, padding: 16, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 3 }}>
          {cls.category ? <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 11, letterSpacing: 1 }}>{String(cls.category).toUpperCase()}</Text> : null}
          <Text style={{ fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text }}>{cls.title}</Text>
        </View>
        <View style={{ width: 58, height: 58, borderRadius: 29, borderWidth: 5, borderColor: done ? colors.ok : colors.selectedBg, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontWeight: '800', color: done ? colors.ok : colors.primary }}>{progress}%</Text>
        </View>
      </View>

      {mentor ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Avatar user={mentor} size={24} />
          <Text style={{ color: colors.muted, flex: 1 }} numberOfLines={1}>{mentor.name}</Text>
        </View>
      ) : null}

      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: done ? colors.ok : colors.muted, fontWeight: '700', fontSize: 12 }}>
            {done ? 'SELESAI SEMPURNA ✓' : 'SEDANG BERJALAN'}
          </Text>
          {lp ? <Text style={{ color: colors.muted, fontSize: 12 }}>{lp.done}/{lp.total} materi</Text> : null}
        </View>
        <View style={{ height: 8, backgroundColor: '#DCE5F5', borderRadius: 4, overflow: 'hidden' }}>
          <View style={{ height: 8, width: `${progress}%`, backgroundColor: barColor }} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title={done ? 'Review materi' : 'Lanjutkan belajar'} secondary onPress={onOpen} /></View>
        {done ? <View style={{ flex: 1 }}><Button title={busy ? 'Menyiapkan...' : 'Sertifikat'} onPress={onCertificate} disabled={busy} /></View> : null}
      </View>
    </View>
  );
}

export default function MyClassesScreen({ navigation }) {
  const { session } = useAuth();
  const [busyId, setBusyId] = useState(null);
  const { loading, error, data, reload } = useAsync(
    () => getMyEnrollmentsRich(session.token, session.user.id),
    [session.token]
  );
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const summary = useMemo(() => summarizeEnrollments(data), [data]);
  const first = (session.user.name || 'Pengguna').split(' ')[0];

  const certificate = async (cls) => {
    setBusyId(cls.id);
    try {
      const cert = await Api.getCertificate(session.token, cls.id);
      await shareCertificate(cert, Api.certificateTemplateUrl(cls));
    } catch (e) {
      Alert.alert('Sertifikat gagal', e.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const header = (
    <View style={{ backgroundColor: colors.accent, borderRadius: 18, padding: 18, gap: 12, marginBottom: 4 }}>
      <View>
        <Text style={{ color: '#9FB0E8', fontWeight: '700', fontSize: 11, letterSpacing: 1 }}>TERUSLAH BELAJAR</Text>
        <Text style={{ color: '#fff', fontFamily: fonts.title, fontSize: 24, fontWeight: '700' }}>Halo, {first}!</Text>
        <Text style={{ color: '#D5DBF3' }}>Lanjutkan progres belajar Anda hari ini.</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="Kursus aktif" value={summary.active} color={colors.accent} />
        <StatTile label="Selesai" value={summary.done} color={colors.ok} />
        <StatTile label="Rata-rata" value={`${summary.average}%`} />
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 14 }}
      data={data || []}
      keyExtractor={(i) => i.id}
      onRefresh={reload}
      refreshing={loading}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState message="Anda belum mengikuti kelas. Daftar dari tab Kelas." />}
      renderItem={({ item }) => {
        const cls = (item.expand && item.expand.class) || { id: item.class, title: 'Kelas' };
        return (
          <CourseCard
            enrollment={item}
            cls={cls}
            busy={busyId === cls.id}
            onOpen={() => navigation.navigate('ClassDetail', { classItem: cls })}
            onCertificate={() => certificate(cls)}
          />
        );
      }}
    />
  );
}
