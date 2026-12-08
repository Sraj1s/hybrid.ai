import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet } from 'react-native';

const dark = {
  background: '#111417',
  surface: '#191F24',
  panel: '#222C31',
  border: '#344147',
  text: '#F4F7FC',
  muted: '#ABB9C0',
  accent: '#C8FA57',
  ink: '#101611',
  inverse: '#101611',
  inverseText: '#F4F7FC',
  accentTrack: '#79932C',
};

const light = {
  background: '#FFFFFF', surface: '#FAF6F6', panel: '#FCE9EB', border: '#E2C9CD',
  text: '#23191A', muted: '#684A50', accent: '#B51C36', ink: '#FFFFFF',
  inverse: '#391920', inverseText: '#FFFFFF', accentTrack: '#7C1426',
};

const createStyles = colors => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 60, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: colors.accent, fontSize: 14, fontWeight: '900', letterSpacing: 2.8 },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20, gap: 16 },
  hero: { padding: 22, borderRadius: 24, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, gap: 10 },
  title: { fontSize: 33, fontWeight: '800', letterSpacing: -1.2, color: colors.text },
  text: { color: colors.text, fontSize: 15, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  accent: { color: colors.accent, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 46, minWidth: '46%', flexDirection: 'row', gap: 6, justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { borderColor: colors.accent, backgroundColor: colors.panel },
  card: { padding: 16, borderRadius: 20, backgroundColor: colors.surface, gap: 10, borderWidth: 1, borderColor: colors.border },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, color: colors.text, backgroundColor: colors.background },
  button: { marginHorizontal: 20, marginVertical: 12, minHeight: 54, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  navigation: { flexDirection: 'row', marginHorizontal: 12, padding: 4, marginBottom: 4, borderWidth: 1, borderColor: colors.border, borderRadius: 19, backgroundColor: colors.surface },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 47, borderRadius: 14 },
  navActive: { backgroundColor: colors.panel },
  choiceList: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, overflow: 'hidden' },
  choiceRow: { minHeight: 58, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, backgroundColor: colors.surface },
  listRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', minHeight: 42, borderTopWidth: 1, borderColor: colors.border },
});

const themes = {
  light: { colors: light, styles: createStyles(light) },
  dark: { colors: dark, styles: createStyles(dark) },
};
const ThemeContext = createContext({ ...themes.light, appearance: 'light', changeAppearance: () => {} });
const preferenceKey = 'hybrid-appearance';

export function ThemeProvider({ children }) {
  const [appearance, setAppearance] = useState('light');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(preferenceKey).then(saved => {
      if (active && (saved === 'light' || saved === 'dark')) setAppearance(saved);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(preferenceKey, appearance).catch(() => {});
  }, [appearance, ready]);
  return <ThemeContext.Provider value={{ ...themes[appearance], appearance, changeAppearance: setAppearance }}>
    {children}
  </ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
