import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { API_URL } from '../config';
import { bannerColor } from '../theme';
import { initials } from '../utils/directory';
import { avatarUrl } from '../utils/avatar';

// Foto profil. Tanpa foto (atau foto gagal dimuat) tampil inisial berwarna.
// Bila onPress diberikan, ketukan pada foto menjalankannya (mis. buka profil pengguna).
export function Avatar({ user, size = 40, onPress, ring }) {
  const [failed, setFailed] = useState(false);
  const file = user && user.avatar;
  useEffect(() => { setFailed(false); }, [file]);
  const url = failed ? null : avatarUrl(user, API_URL);
  const name = (user && user.name) || '';

  const box = (
    <View style={{
      width: size, height: size, borderRadius: size * 0.3, overflow: 'hidden',
      backgroundColor: bannerColor(name || '?'), alignItems: 'center', justifyContent: 'center',
      borderWidth: ring ? 3 : 0, borderColor: ring || 'transparent',
    }}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: '100%', height: '100%' }} onError={() => setFailed(true)} />
      ) : (
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.4 }}>{initials(name)}</Text>
      )}
    </View>
  );
  if (!onPress) return box;
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button" accessibilityLabel={`Profil ${name || 'pengguna'}`}>
      {box}
    </TouchableOpacity>
  );
}
