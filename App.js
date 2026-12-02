import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AuthProvider } from './src/context/AuthContext';
import { FavoritProvider } from './src/context/FavoritContext';
import AppNavigator from './src/navigation/AppNavigator';
import { applyFonts } from './src/fonts';

applyFonts();

export default function App() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  if (!loaded && !error) return null; // tunggu huruf siap (sekejap)

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <FavoritProvider>
        <AppNavigator />
      </FavoritProvider>
    </AuthProvider>
  );
}
