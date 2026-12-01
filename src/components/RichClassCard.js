import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, bannerColor } from '../theme';
import { Avatar } from './Avatar';
import { mentorOf } from '../utils/stats';

function Meta({ icon, text, color }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name={icon} size={14} color={color || colors.muted} />
      <Text style={{ color: color || colors.muted, fontSize: 12 }}>{text}</Text>
    </View>
  );
}

// Kartu kelas: judul, kategori, mentor (foto, nama, poin), jumlah materi.
// Untuk mentor pemilik kelas, ditambah jumlah peserta dan yang sudah lulus.
export function RichClassCard({ item, onPress, favorite, onToggleFavorite }) {
  const mentor = mentorOf(item);
  const initials = (item.title || '?').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const hasOwnerStats = item.participant_count !== undefined;
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button"
      style={{ backgroundColor: colors.card, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
      <View style={{ height: 84, backgroundColor: bannerColor(item.category || item.title), alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 30, fontWeight: '700', fontFamily: fonts.title, opacity: 0.9 }}>{initials}</Text>
        {onToggleFavorite ? (
          <TouchableOpacity onPress={onToggleFavorite} accessibilityLabel="Favorit" hitSlop={10} style={{ position: 'absolute', top: 10, right: 12 }}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color="#fff" />
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={{ padding: 14, gap: 8 }}>
        {item.category ? <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 11, letterSpacing: 1 }}>{String(item.category).toUpperCase()}</Text> : null}
        <Text style={{ fontFamily: fonts.title, fontSize: 17, fontWeight: '700', color: colors.text }}>{item.title}</Text>
        {item.description ? <Text style={{ color: colors.muted }} numberOfLines={2}>{item.description}</Text> : null}

        {mentor ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Avatar user={mentor} size={26} />
            <Text style={{ flex: 1, color: colors.text, fontSize: 13 }} numberOfLines={1}>{mentor.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: colors.selectedBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Ionicons name="star" size={12} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{mentor.credibility_points || 0} poin</Text>
            </View>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
          {item.lesson_count !== undefined ? <Meta icon="book-outline" text={`${item.lesson_count} materi`} /> : null}
          {hasOwnerStats ? <Meta icon="people-outline" text={`${item.participant_count} peserta`} color={colors.accent} /> : null}
          {hasOwnerStats ? <Meta icon="checkmark-circle-outline" text={`${item.completed_count || 0} selesai`} color={colors.ok} /> : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}
