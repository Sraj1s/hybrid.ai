import { StyleSheet } from 'react-native';

export const colors = {
  background: '#0C1015',
  surface: '#151B24',
  panel: '#1D2835',
  border: '#2B3949',
  text: '#F4F7FC',
  muted: '#ACBACC',
  accent: '#C8FA57',
  ink: '#101611',
};

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { minHeight: 60, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: colors.accent, fontSize: 14, fontWeight: '900', letterSpacing: 2.8 },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20, gap: 16 },
  hero: { padding: 22, borderRadius: 24, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, gap: 10 },
  title: { fontSize: 29, fontWeight: '900', letterSpacing: -0.8, color: colors.text },
  text: { color: colors.text, fontSize: 15, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  accent: { color: colors.accent, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 46, minWidth: '46%', flexDirection: 'row', gap: 6, justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  selected: { borderColor: colors.accent, backgroundColor: colors.panel },
  card: { padding: 16, borderRadius: 20, backgroundColor: colors.surface, gap: 10, borderWidth: 1, borderColor: colors.border },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, color: colors.text, backgroundColor: colors.background },
  button: { marginHorizontal: 20, marginVertical: 12, minHeight: 52, borderRadius: 14, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  listRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', minHeight: 42, borderTopWidth: 1, borderColor: colors.border },
});
