import React from 'react';
import { View, Text } from 'react-native';
import { colors } from '../theme';

export function StatTile({ label, value, color }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: color || colors.primary }}>{value}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

// Ringkasan mentor: jumlah kursus, jumlah siswa, dan poin kredibilitas.
export function MentorStats({ user }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <StatTile label="Kursus" value={user.course_count || 0} color={colors.accent} />
      <StatTile label="Siswa" value={user.student_count || 0} color={colors.ok} />
      <StatTile label="Poin" value={user.credibility_points || 0} />
    </View>
  );
}
