import React from 'react';
import { ScrollView, Text, View, Linking } from 'react-native';
import { Button, Loading, ErrorState, Heading, colors, fonts } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { MentorStats } from '../components/MentorStats';
import { RichClassCard } from '../components/RichClassCard';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Api from '../services/ApiService';
import { getMentorClasses } from '../services/RichService';

// Profil publik pengguna lain: foto, nama, bio, tautan portofolio.
// Untuk mentor ditambah jumlah kursus, jumlah siswa, poin, dan daftar kursusnya. Email tidak ditampilkan.
export default function UserProfileScreen({ route, navigation }) {
  const { userId } = route.params;
  const { session } = useAuth();
  const { loading, error, data, reload } = useAsync(async () => {
    const user = await Api.getMe(session.token, userId);
    const classes = user.role === 'mentor' ? await getMentorClasses(session.token, userId).catch(() => []) : [];
    return { user, classes };
  }, [userId]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { user: u, classes } = data;
  const isMentor = u.role === 'mentor';
  const isMe = u.id === session.user.id;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 24, gap: 12 }}>
      <Avatar user={u} size={96} />
      <Heading>{u.name || 'Pengguna'}</Heading>
      <Text style={{ color: colors.muted }}>{isMentor ? 'Mentor' : 'Siswa'}</Text>

      {isMentor ? <MentorStats user={u} /> : null}

      <Text style={{ color: colors.text }}>{u.bio ? u.bio : 'Belum ada bio.'}</Text>

      {u.portfolio_url ? (
        <Text style={{ color: colors.accent }} onPress={() => Linking.openURL(u.portfolio_url)}>
          {u.portfolio_url}
        </Text>
      ) : (
        <Text style={{ color: colors.muted }}>Belum ada tautan portofolio.</Text>
      )}

      {isMe ? <Button title="Edit profil saya" secondary onPress={() => navigation.navigate('EditProfile')} /> : null}

      {isMentor ? (
        <View style={{ gap: 12, marginTop: 8 }}>
          <Text style={{ fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.text }}>Kursus oleh {u.name}</Text>
          {classes.length === 0 ? <Text style={{ color: colors.muted }}>Belum ada kursus.</Text> : null}
          {classes.map((c) => (
            <RichClassCard key={c.id} item={{ ...c, participant_count: undefined, completed_count: undefined }}
              onPress={() => navigation.navigate('ClassDetail', { classItem: c })} />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
