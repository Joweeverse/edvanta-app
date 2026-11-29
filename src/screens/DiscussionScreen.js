import React, { useEffect, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Switch, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Loading, ErrorState, EmptyState, colors } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { useAsync } from '../components/useAsync';
import { useAuth } from '../context/AuthContext';
import * as Api from '../services/ApiService';

const HEADER_HEIGHT = 56;

// Diskusi per materi: kolom publik dan pesan privat antara siswa dan mentor kelas.
export default function DiscussionScreen({ route, navigation }) {
  const { lesson, classItem } = route.params;
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const isMentor = session.user.id === classItem.mentor;
  const [text, setText] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [replyTo, setReplyTo] = useState(null); // { id, name } : mentor membalas privat
  const [busy, setBusy] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const { loading, error, data, reload } = useAsync(
    () => Api.getDiscussions(session.token, lesson.id),
    [lesson.id]
  );

  const send = async () => {
    if (!text.trim()) { Alert.alert('Pesan kosong', 'Tulis pesan dulu.'); return; }
    const priv = isMentor ? !!replyTo : isPrivate;
    setBusy(true);
    try {
      await Api.postDiscussion(session.token, {
        lesson: lesson.id,
        user: session.user.id,
        message: text,
        isPrivate: priv,
        recipient: isMentor ? (replyTo && replyTo.id) : classItem.mentor,
      });
      setText('');
      setReplyTo(null);
      await reload();
    } catch (e) {
      Alert.alert('Gagal mengirim', e.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const canSend = text.trim().length > 0 && !busy;

  return (
    // 'padding' di Android dan iOS: kolom tulis ikut naik mengikuti keyboard.
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior="padding"
      keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
    >
      {(data || []).length === 0 ? (
        <EmptyState message="Belum ada diskusi. Mulai dengan bertanya." />
      ) : (
        <FlatList
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          data={data}
          keyExtractor={(i) => i.id}
          keyboardShouldPersistTaps="handled"
          onRefresh={reload}
          refreshing={loading}
          renderItem={({ item }) => {
            const authorUser = (item.expand && item.expand.user) || { id: item.user };
            const author = authorUser.name || 'Pengguna';
            const mine = item.user === session.user.id;
            return (
              <View style={{ flexDirection: mine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8, alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '92%' }}>
                <Avatar user={authorUser} size={34} onPress={() => navigation.navigate('UserProfile', { userId: item.user })} />
                <View style={{ flexShrink: 1, backgroundColor: mine ? colors.selectedBg : colors.card, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, gap: 4 }}>
                  <Text style={{ fontWeight: '700', color: colors.accent, fontSize: 12 }}>
                    {author}{item.is_private ? ' · privat' : ''}
                  </Text>
                  <Text style={{ color: colors.text }}>{item.message}</Text>
                  {isMentor && item.is_private && !mine ? (
                    <TouchableOpacity onPress={() => setReplyTo({ id: item.user, name: author })}>
                      <Text style={{ color: colors.primary, fontSize: 12 }}>Balas privat</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}

      <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: keyboardOpen ? 10 : Math.max(insets.bottom, 10), gap: 8, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border }}>
        {isMentor ? (
          replyTo ? (
            <TouchableOpacity onPress={() => setReplyTo(null)}>
              <Text style={{ color: colors.primary }}>Membalas privat ke {replyTo.name} (ketuk untuk batal)</Text>
            </TouchableOpacity>
          ) : null
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Switch value={isPrivate} onValueChange={setIsPrivate} trackColor={{ true: colors.primary }} />
            <Text style={{ color: colors.text }}>Kirim privat ke mentor</Text>
          </View>
        )}
        {/* Kolom tulis dan tombol kirim sebaris, jadi tombol selalu di atas keyboard. */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Tulis pesan"
            placeholderTextColor={colors.muted}
            multiline
            style={{ flex: 1, maxHeight: 120, borderWidth: 1, borderColor: colors.border, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 10, color: colors.text, backgroundColor: colors.bg }}
          />
          <TouchableOpacity
            onPress={send}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Kirim pesan"
            style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', opacity: canSend ? 1 : 0.5 }}
          >
            <Ionicons name={busy ? 'hourglass' : 'send'} size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
