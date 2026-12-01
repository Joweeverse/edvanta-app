import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fonts, bannerColor } from '../theme';
import { useAsync } from './useAsync';
import { useAuth } from '../context/AuthContext';
import { getClassesRich, getMyEnrollmentsRich } from '../services/RichService';
import { recommend } from '../utils/recommend';

// Bagian "Rekomendasi untukmu" (fuzzy logic) untuk siswa. Gagal memuat tidak merusak Beranda.
export function Recommended({ navigation }) {
  const { session } = useAuth();
  const uid = session.user.id;
  const { data, error, reload } = useAsync(async () => {
    const [classes, enrollments] = await Promise.all([getClassesRich(session.token), getMyEnrollmentsRich(session.token, uid)]);
    return recommend(classes, enrollments, uid, 4);
  }, [session.token, uid]);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="sparkles" size={18} color={colors.accent} />
        <Text style={{ fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text }}>Rekomendasi untukmu</Text>
      </View>
      {error ? <Text style={{ color: colors.muted }}>Rekomendasi belum bisa dimuat: {error}</Text> : null}
      {data && data.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada kelas lain untuk direkomendasikan.</Text> : null}
      {(data || []).map(({ item, score, reasons }) => (
        <TouchableOpacity key={item.id} onPress={() => navigation.navigate('ClassDetail', { classItem: item })}
          style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
          <View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: bannerColor(item.category || item.title), alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{score}%</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '700' }} numberOfLines={1}>{item.title}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={2}>{reasons.join(' · ')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}
