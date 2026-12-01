import React from 'react';
import { FlatList } from 'react-native';
import { EmptyState, colors } from '../components/ui';
import { RichClassCard } from '../components/RichClassCard';
import { useFavorit } from '../context/FavoritContext';

export default function FavoritScreen({ navigation }) {
  const { items, toggle } = useFavorit();
  if (items.length === 0) return <EmptyState message="Belum ada kelas favorit. Ketuk ikon hati di daftar kelas." />;
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 14 }}
      data={items}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => (
        <RichClassCard item={item} favorite onToggleFavorite={() => toggle(item)}
          onPress={() => navigation.navigate('ClassDetail', { classItem: item })} />
      )}
    />
  );
}
