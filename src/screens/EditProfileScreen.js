import React, { useState } from 'react';
import { ScrollView, Alert, View, Text } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Button, Field, colors } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { validateProfile } from '../utils/validators';
import * as Api from '../services/ApiService';
import { uploadAvatar, removeAvatar, MAX_AVATAR_BYTES } from '../services/AvatarService';

export default function EditProfileScreen({ navigation }) {
  const { session, updateUser } = useAuth();
  const u = session.user;
  const [form, setForm] = useState({ name: u.name || '', bio: u.bio || '', portfolio_url: u.portfolio_url || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const set = (k) => (v) => setForm({ ...form, [k]: v });

  const pickPhoto = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true });
    if (res.canceled || !res.assets || res.assets.length === 0) return;
    const asset = res.assets[0];
    if (asset.mimeType && !asset.mimeType.startsWith('image/')) { Alert.alert('Berkas tidak didukung', 'Pilih berkas gambar (JPG, PNG, atau WEBP).'); return; }
    if (asset.size && asset.size > MAX_AVATAR_BYTES) { Alert.alert('Foto terlalu besar', 'Ukuran maksimal 5 MB.'); return; }
    setPhotoBusy(true);
    try {
      const updated = await uploadAvatar(session.token, u.id, asset);
      await updateUser({ avatar: updated.avatar });
    } catch (e) {
      Alert.alert('Gagal mengunggah foto', e.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const deletePhoto = async () => {
    setPhotoBusy(true);
    try {
      await removeAvatar(session.token, u.id);
      await updateUser({ avatar: '' });
    } catch (e) {
      Alert.alert('Gagal menghapus foto', e.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const submit = async () => {
    const e = validateProfile(form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const updated = await Api.updateProfile(session.token, u.id, form);
      await updateUser(updated);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Gagal menyimpan', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20 }}>
      <View style={{ alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <Avatar user={u} size={96} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title={photoBusy ? 'Memproses...' : 'Pilih foto'} secondary onPress={pickPhoto} disabled={photoBusy} />
          {u.avatar ? <Button title="Hapus foto" secondary onPress={deletePhoto} disabled={photoBusy} /> : null}
        </View>
        <Text style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
          JPG, PNG, atau WEBP, maksimal 5 MB. Tanpa foto, yang tampil adalah inisial namamu.
        </Text>
      </View>
      <Field label="Nama" value={form.name} onChangeText={set('name')} error={errors.name} autoCapitalize="words" />
      <Field label="Bio singkat" value={form.bio} onChangeText={set('bio')} multiline numberOfLines={3} autoCapitalize="sentences" />
      <Field label="Tautan portofolio" value={form.portfolio_url} onChangeText={set('portfolio_url')} error={errors.portfolio_url}
        keyboardType="url" placeholder="https://..." />
      <Button title={busy ? 'Menyimpan...' : 'Simpan'} onPress={submit} disabled={busy} />
    </ScrollView>
  );
}
