import React, { useState } from 'react';
import { ScrollView, Text, View, TextInput, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, Button } from '../components/ui';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Partner from '../services/PartnerService';

const card = { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 10 };
const h = { fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text };

function SectionError({ message, onRetry }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: colors.error }}>{message}</Text>
      <Button title="Coba lagi" secondary onPress={onRetry} />
    </View>
  );
}

// Bagian 1: TheHistoryOfIndonesia (kelompok Kiwi)
function HistorySection({ token }) {
  const { loading, error, data, reload } = useAsync(() => Partner.getHistoryPath(token), [token]);
  const [open, setOpen] = useState(null);

  const openVideo = (url) => Linking.openURL(url).catch(() => {});

  return (
    <View style={card}>
      <Text style={h}>Belajar Sejarah Indonesia</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>Sumber: TheHistoryOfIndonesia</Text>
      {loading && !data ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <SectionError message={error} onRetry={reload} /> : null}
      {data && data.eras.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada data.</Text> : null}
      {data && data.eras.map((era) => (
        <View key={era.id} style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 }}>
          <TouchableOpacity onPress={() => setOpen(open === era.id ? null : era.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{era.title}</Text>
              {era.subtitle ? <Text style={{ color: colors.muted }} numberOfLines={2}>{era.subtitle}</Text> : null}
            </View>
            <Ionicons name={open === era.id ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
          </TouchableOpacity>
          {open === era.id ? era.chapters.map((c) => (
            <View key={c.id} style={{ marginTop: 8, marginLeft: 8, gap: 2 }}>
              <Text style={{ color: colors.accent, fontWeight: '600' }}>{c.step ? `${c.step}. ` : ''}{c.title}</Text>
              {c.summary ? <Text style={{ color: colors.muted }} numberOfLines={3}>{c.summary}</Text> : null}
              {c.videoUrl ? (
                <TouchableOpacity onPress={() => openVideo(c.videoUrl)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="logo-youtube" size={18} color={colors.primary} />
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>Tonton video</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )) : null}
        </View>
      ))}
    </View>
  );
}

// Bagian 2: LingoGo (frasa bahasa daerah)
function PhrasebookSection({ token }) {
  const nav = useNavigation();
  const [q, setQ] = useState('');
  const [state, setState] = useState({ loading: false, error: null, items: null });

  const search = async () => {
    if (q.trim().length < 2) {
      setState({ loading: false, error: 'Ketik minimal 2 huruf nama kota', items: null });
      return;
    }
    setState({ loading: true, error: null, items: null });
    try {
      setState({ loading: false, error: null, items: await Partner.searchCities(token, q) });
    } catch (e) {
      setState({ loading: false, error: e.message, items: null });
    }
  };

  return (
    <View style={card}>
      <Text style={h}>Frasa Bahasa Daerah</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>Sumber: LingoGo. Cari kota untuk melihat frasa sehari-hari dalam bahasa daerahnya.</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Contoh: Surabaya"
          placeholderTextColor={colors.muted}
          onSubmitEditing={search}
          returnKeyType="search"
          style={{ flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 10, backgroundColor: colors.bg, color: colors.text }}
        />
        <Button title="Cari" onPress={search} disabled={state.loading} />
      </View>
      {state.loading ? <ActivityIndicator color={colors.primary} /> : null}
      {state.error ? <SectionError message={state.error} onRetry={search} /> : null}
      {state.items && state.items.length === 0 ? <Text style={{ color: colors.muted }}>Kota tidak ditemukan.</Text> : null}
      {state.items && state.items.map((c) => (
        <TouchableOpacity key={c.code} onPress={() => nav.navigate('Phrasebook', { code: c.code, name: c.name })}
          style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 }}>
          <Text style={{ fontWeight: '700', color: colors.text }}>{c.name}</Text>
          <Text style={{ color: colors.muted }}>{[c.province, c.language].filter(Boolean).join(' · ')}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// Tiap bagian memuat datanya sendiri: bila satu layanan mitra mati, bagian lain tetap jalan.
export default function ExploreScreen() {
  const { session } = useAuth();
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
      <HistorySection token={session.token} />
      <PhrasebookSection token={session.token} />
    </ScrollView>
  );
}
