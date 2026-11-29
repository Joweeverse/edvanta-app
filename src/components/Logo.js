import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

// Logo Edvanta: kotak soga dengan topi toga, dan (opsional) tulisan nama.
export function Logo({ size = 32, withText = true, light = false }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="school" size={size * 0.58} color="#fff" />
      </View>
      {withText ? (
        <Text style={{ fontFamily: fonts.title, fontWeight: '700', fontSize: size * 0.56, color: light ? '#fff' : colors.primary }}>Edvanta</Text>
      ) : null}
    </View>
  );
}

// Dipasang di header: mengetuk logo kembali ke Beranda.
export function LogoButton({ onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityRole="button" accessibilityLabel="Ke Beranda Edvanta" hitSlop={8} style={style}>
      <Logo size={28} withText={false} />
    </TouchableOpacity>
  );
}
