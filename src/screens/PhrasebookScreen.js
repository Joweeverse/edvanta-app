import React, { useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { colors, fonts, Loading, ErrorState, Button } from '../components/ui';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Partner from '../services/PartnerService';

export default function PhrasebookScreen({ route, navigation }) {
  const { code } = route.params;
  const { session } = useAuth();
  const [lang, setLang] = useState('');
  const { loading, error, data, reload } = useAsync(
    () => Partner.getPhrasebook(session.token, code, lang),
    [code, lang, session.token]
  );

  if (loading && !data) return <Loading label="Memuat frasa..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <View>
        <Text style={{ fontFamily: fonts.title, fontSize: 22, fontWeight: '700', color: colors.text }}>{data.city.name}</Text>
        <Text style={{ color: colors.muted }}>{data.city.province}</Text>
        <Text style={{ color: colors.accent, fontWeight: '600', marginTop: 4 }}>
          {data.language.name}{data.language.nativeName ? ` (${data.language.nativeName})` : ''}
        </Text>
        {data.language.approximate ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>Data asli belum ada, frasa memakai bahasa terdekat.</Text>
        ) : null}
      </View>

      <View style={{ backgroundColor: colors.selectedBg, borderRadius: 12, padding: 12, gap: 8 }}>
        <Text style={{ color: colors.text }}>
          Latih frasa ini lewat kuis, lihat kelas mentor dan sejarah yang terkait dengan {data.city.name}.
        </Text>
        <Button title="Buka Kelas Bahasa Wisata"
          onPress={() => navigation.navigate('KelasWisata', { code, lang: lang || data.language.code })} />
      </View>

      {data.languages.length > 1 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {data.languages.map((l) => {
            const active = l.code === data.language.code;
            return (
              <TouchableOpacity key={l.code} onPress={() => setLang(l.code)}
                style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.selectedBg : colors.card }}>
                <Text style={{ color: active ? colors.primary : colors.text, fontWeight: '600' }}>{l.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {data.categories.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada frasa.</Text> : null}
      {data.categories.map((cat) => (
        <View key={cat.code} style={{ gap: 8 }}>
          <Text style={{ fontFamily: fonts.title, fontSize: 17, fontWeight: '700', color: colors.text }}>{cat.name}</Text>
          {cat.phrases.map((p) => (
            <View key={p.key} style={{ backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 2 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>{p.text}</Text>
              {p.pronunciation ? <Text style={{ color: colors.muted, fontStyle: 'italic' }}>{p.pronunciation}</Text> : null}
              <Text style={{ color: colors.text }}>{p.meaning}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>Sumber: LingoGo</Text>
    </ScrollView>
  );
}
