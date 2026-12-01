import React, { useEffect, useMemo } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Loading, ErrorState, EmptyState, Button, colors, fonts } from '../components/ui';
import { RichClassCard } from '../components/RichClassCard';
import { StatTile } from '../components/MentorStats';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import { getMentorClasses } from '../services/RichService';
import { summarizeMentorClasses } from '../utils/stats';

// Tab "Kelas Diampu" untuk mentor: ringkasan, lalu tiap kelas dengan jumlah peserta dan yang sudah selesai.
export default function MentorClassesScreen({ navigation }) {
  const { session } = useAuth();
  const { loading, error, data, reload } = useAsync(
    () => getMentorClasses(session.token, session.user.id),
    [session.token, session.user.id]
  );
  useEffect(() => navigation.addListener('focus', reload), [navigation, reload]);
  const summary = useMemo(() => summarizeMentorClasses(data), [data]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 14 }}
      data={data || []}
      keyExtractor={(i) => i.id}
      onRefresh={reload}
      refreshing={loading}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatTile label="Kelas" value={summary.courses} color={colors.accent} />
            <StatTile label="Total peserta" value={summary.participants} />
            <StatTile label="Total selesai" value={summary.completed} color={colors.ok} />
          </View>
          <Button title="+ Buat kelas baru" onPress={() => navigation.navigate('CreateClass')} />
        </View>
      }
      ListEmptyComponent={<EmptyState message="Anda belum membuat kelas." />}
      renderItem={({ item }) => (
        <RichClassCard item={item} onPress={() => navigation.navigate('MentorClass', { classItem: item })} />
      )}
    />
  );
}
