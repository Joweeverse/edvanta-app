import React, { useCallback } from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Button, colors, fonts } from '../components/ui';
import { Logo } from '../components/Logo';
import { Avatar } from '../components/Avatar';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import { getMentors } from '../services/DirectoryService';
import { topMentors } from '../utils/directory';
import { Recommended } from '../components/Recommended';

const card = { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14 };
const h = { fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text };

const STEPS = [
  { icon: 'search', title: 'Pilih kelas', text: 'Cari kelas berdasarkan kategori, lalu daftar.' },
  { icon: 'play-circle', title: 'Belajar bertahap', text: 'Ikuti materi berurutan dan kerjakan kuis. Nilai dihitung di server.' },
  { icon: 'ribbon', title: 'Raih sertifikat', text: 'Selesaikan semua materi, lalu unduh sertifikat berisi namamu.' },
];

export default function HomeScreen({ navigation }) {
  const { session } = useAuth();
  const isMentor = session.user.role === 'mentor';
  const first = (session.user.name || 'Pengguna').split(' ')[0];
  const { data, error, reload } = useAsync(() => getMentors(session.token), [session.token]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  const top = data ? topMentors(data, 3) : [];

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={{ backgroundColor: colors.accent, borderRadius: 18, padding: 20, gap: 12 }}>
        <Logo size={36} light />
        <Text style={{ color: '#fff', fontFamily: fonts.title, fontSize: 24, fontWeight: '700' }}>Halo, {first}!</Text>
        <Text style={{ color: '#E6E9F5', lineHeight: 21 }}>
          Edvanta adalah kelas digital tempat mentor berbagi materi dan kuis, dan siswa belajar dengan progres yang tercatat
          sampai mendapat sertifikat.
        </Text>
        <Button title={isMentor ? 'Kelola kelas saya' : 'Jelajahi kelas'} onPress={() => navigation.navigate(isMentor ? 'Kelas Saya' : 'Kelas')} />
      </View>

      {!isMentor ? <Recommended navigation={navigation} /> : null}

      <View style={{ gap: 10 }}>
        <Text style={h}>Cara kerja</Text>
        {STEPS.map((s, i) => (
          <View key={s.title} style={[card, { flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.selectedBg, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={s.icon} size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{i + 1}. {s.title}</Text>
              <Text style={{ color: colors.muted }}>{s.text}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={h}>Mentor teratas</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MentorDirectory')}>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Lihat semua</Text>
          </TouchableOpacity>
        </View>
        {error ? <Text style={{ color: colors.muted }}>Mentor belum bisa dimuat: {error}</Text> : null}
        {data && top.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada mentor.</Text> : null}
        {top.map((m) => (
          <TouchableOpacity key={m.id} onPress={() => navigation.navigate('UserProfile', { userId: m.id })}
            style={[card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
            <Text style={{ color: colors.accent, fontWeight: '800', width: 24 }}>#{m.rank}</Text>
            <Avatar user={m} size={38} onPress={() => navigation.navigate('UserProfile', { userId: m.id })} />
            <Text style={{ flex: 1, color: colors.text, fontWeight: '600' }} numberOfLines={1}>{m.name}</Text>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>{m.points} poin</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Direktori mentor" secondary onPress={() => navigation.navigate('MentorDirectory')} /></View>
        <View style={{ flex: 1 }}><Button title="Favorit" secondary onPress={() => navigation.navigate('Favorit')} /></View>
      </View>
    </ScrollView>
  );
}
