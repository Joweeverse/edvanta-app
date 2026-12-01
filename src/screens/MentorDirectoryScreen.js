import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Loading, ErrorState, EmptyState, colors, fonts } from '../components/ui';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import { getMentors } from '../services/DirectoryService';
import { Avatar } from '../components/Avatar';
import { rankMentors, filterMentors } from '../utils/directory';

const MEDAL = { 1: '#F2B31B', 2: '#C9CED6', 3: '#D98A3D' };

function Podium({ mentors, onOpen }) {
  // Urutan tampilan: #2, #1, #3 (juara pertama di tengah dan lebih tinggi).
  const order = [mentors[1], mentors[0], mentors[2]].filter(Boolean);
  return (
    <View style={{ backgroundColor: colors.accent, borderRadius: 18, padding: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="trophy" size={22} color="#F2B31B" />
        <View>
          <Text style={{ color: '#fff', fontFamily: fonts.title, fontSize: 18, fontWeight: '700' }}>Top Mentor</Text>
          <Text style={{ color: '#C9D0EA', fontSize: 12 }}>Berdasarkan poin kredibilitas</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 10 }}>
        {order.map((m) => {
          const first = m.rank === 1;
          return (
            <TouchableOpacity key={m.id} onPress={() => onOpen(m)} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: first ? 14 : 10, paddingHorizontal: 6,
              backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 14 }}>
              <Avatar user={m} size={first ? 64 : 52} ring={MEDAL[m.rank]} onPress={() => onOpen(m)} />
              <View style={{ backgroundColor: MEDAL[m.rank], borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 11, color: '#3B2A20' }}>#{m.rank}</Text>
              </View>
              <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 12 }} numberOfLines={2}>{m.name}</Text>
              <Text style={{ color: '#F7D98B', fontWeight: '700', fontSize: 12 }}>{m.points} poin</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function MentorDirectoryScreen({ navigation }) {
  const { session } = useAuth();
  const [query, setQuery] = useState('');
  const { loading, error, data, reload } = useAsync(() => getMentors(session.token), [session.token]);
  const ranked = useMemo(() => rankMentors(data || []), [data]);
  const shown = useMemo(() => filterMentors(ranked, query), [ranked, query]);

  if (loading && !data) return <Loading label="Memuat mentor..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  const open = (m) => navigation.navigate('UserProfile', { userId: m.id });

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}
      keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}>
      <View>
        <Text style={{ fontFamily: fonts.title, fontSize: 24, fontWeight: '700', color: colors.text }}>Daftar Mentor</Text>
        <Text style={{ color: colors.muted }}>Belajar langsung dari para ahli di bidangnya.</Text>
      </View>

      {ranked.length > 0 ? <Podium mentors={ranked.slice(0, 3)} onOpen={open} /> : null}

      <TextInput value={query} onChangeText={setQuery} placeholder="Cari nama atau keahlian mentor..." placeholderTextColor={colors.muted}
        style={{ padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, color: colors.text }} />

      {shown.length === 0 ? <EmptyState message={query ? 'Tidak ada mentor yang cocok.' : 'Belum ada mentor.'} /> : null}
      {shown.map((m) => (
        <TouchableOpacity key={m.id} onPress={() => open(m)}
          style={{ backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar user={m} size={46} onPress={() => open(m)} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.text }} numberOfLines={2}>{m.name}</Text>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>#{m.rank} · {m.points} poin · {m.course_count || 0} kursus · {m.student_count || 0} siswa</Text>
            </View>
          </View>
          <Text style={{ color: colors.muted }} numberOfLines={2}>{m.bio ? m.bio : 'Mentor belum menambahkan deskripsi diri.'}</Text>
          <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12 }}>LIHAT PROFIL ›</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
