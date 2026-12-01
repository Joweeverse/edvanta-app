import React, { useMemo, useState } from 'react';
import { FlatList, TextInput, View, RefreshControl, ScrollView, TouchableOpacity, Text } from 'react-native';
import { Loading, ErrorState, EmptyState, colors } from '../components/ui';
import { RichClassCard } from '../components/RichClassCard';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import { useFavorit } from '../context/FavoritContext';
import { getClassesRich } from '../services/RichService';
import { categoriesOf, filterClasses } from '../utils/directory';

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button"
      style={{ paddingVertical: 7, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1,
        borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primary : colors.card }}>
      <Text style={{ color: active ? '#fff' : colors.text, fontWeight: '600' }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function ClassListScreen({ navigation }) {
  const { session } = useAuth();
  const { isFavorit, toggle } = useFavorit();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null); // null = Semua
  const { loading, error, data, reload } = useAsync(() => getClassesRich(session.token), [session.token]);

  const categories = useMemo(() => categoriesOf(data), [data]);
  const filtered = useMemo(() => filterClasses(data, { query, category }), [data, query, category]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Cari kelas, kategori, atau mentor"
        placeholderTextColor={colors.muted}
        style={{ margin: 16, marginBottom: 10, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, color: colors.text }}
      />
      <View style={{ height: 44 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}>
          <Chip label="Semua" active={category === null} onPress={() => setCategory(null)} />
          {categories.map((c) => (
            <Chip key={c} label={c} active={category && category.toLowerCase() === c.toLowerCase()} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>
      {filtered.length === 0 ? (
        <EmptyState message={query || category ? 'Tidak ada kelas yang cocok.' : 'Belum ada kelas tersedia.'} />
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 16, gap: 14 }}
          data={filtered}
          keyExtractor={(i) => i.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
          renderItem={({ item }) => (
            <RichClassCard
              item={item}
              favorite={isFavorit(item.id)}
              onToggleFavorite={() => toggle(item)}
              onPress={() => navigation.navigate('ClassDetail', { classItem: item })}
            />
          )}
        />
      )}
    </View>
  );
}
