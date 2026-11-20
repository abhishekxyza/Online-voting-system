import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/lib/i18n';
import { useAuth } from '@/store/auth-context';

export const colors = {
  ink: '#172c27',
  muted: '#64736e',
  green: '#176b53',
  greenDark: '#12523f',
  mint: '#e5f3ed',
  paper: '#ffffff',
  canvas: '#f5f7f6',
  border: '#e2e9e5',
  amber: '#fff3d8',
  red: '#b42318',
  blue: '#e8f1fb',
  blueInk: '#17457a',
};

export function AppShell({
  children,
  title,
  eyebrow = 'SOVEREIGN VOTING BLUEPRINT · DEMO',
  scroll = true,
}: {
  children: ReactNode;
  title?: string;
  eyebrow?: string;
  scroll?: boolean;
}) {
  const { width } = useWindowDimensions();
  const compact = width < 700;
  const { voter, signOut, prefs, setLanguage, setFontScale, toggleHighContrast } = useAuth();
  const bg = prefs.highContrast ? '#ffffff' : colors.canvas;
  const text = prefs.highContrast ? '#000000' : colors.ink;
  const body = (
    <View style={styles.body}>
      {title ? (
        <View style={styles.pageHeading}>
          <Text style={[styles.eyebrow, { fontSize: 11 * prefs.fontScale }]}>{eyebrow}</Text>
          <Text style={[styles.pageTitle, { color: text, fontSize: 30 * prefs.fontScale, lineHeight: 38 * prefs.fontScale }]}>{title}</Text>
        </View>
      ) : null}
      <View accessibilityLabel="Accessibility and language controls" style={[styles.controls, prefs.highContrast && styles.controlsContrast]}>
        <Text style={[styles.controlLabel, { fontSize: 11 * prefs.fontScale }]}>Language / भाषा</Text>
        <View style={styles.langRow}>
          {(['en', 'hi'] as const).map((code) => (
            <Pressable key={code} accessibilityRole="button" accessibilityState={{ selected: prefs.language === code }} onPress={() => setLanguage(code)} style={[styles.chip, prefs.language === code && styles.chipActive]}>
              <Text style={[styles.chipText, prefs.language === code && styles.chipTextActive, { fontSize: 12 * prefs.fontScale }]}>{code === 'en' ? 'English' : 'हिन्दी'}</Text>
            </Pressable>
          ))}
          <Text style={[styles.moreLang, { fontSize: 11 * prefs.fontScale }]}>22 scheduled languages supported in production blueprint</Text>
        </View>
        <View style={styles.langRow}>
          <Pressable accessibilityRole="button" onPress={() => setFontScale(Math.max(0.9, +(prefs.fontScale - 0.1).toFixed(1)))} style={styles.chip}><Text style={[styles.chipText, { fontSize: 12 * prefs.fontScale }]}>A−</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setFontScale(Math.min(1.4, +(prefs.fontScale + 0.1).toFixed(1)))} style={styles.chip}><Text style={[styles.chipText, { fontSize: 12 * prefs.fontScale }]}>A+</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: prefs.highContrast }} onPress={toggleHighContrast} style={[styles.chip, prefs.highContrast && styles.chipActive]}><Text style={[styles.chipText, prefs.highContrast && styles.chipTextActive, { fontSize: 12 * prefs.fontScale }]}>High contrast</Text></Pressable>
        </View>
      </View>
      {children}
      <Text style={[styles.footer, { fontSize: 11 * prefs.fontScale }]}>{t(prefs.language, 'demoNotice')} · Not an official election system.</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <View style={[styles.page, { paddingHorizontal: width < 600 ? 16 : 32 }]}>
        <View style={[styles.nav, prefs.highContrast && styles.navContrast]}>
          <Link href="/" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Go to elections home" style={styles.brand}>
              <View style={styles.brandMark}><Text style={styles.brandMarkText}>🇮🇳</Text></View>
              <Text style={[styles.brandText, { color: text, fontSize: 17 * prefs.fontScale }]}>{t(prefs.language, 'appName')}</Text>
            </Pressable>
          </Link>
          <View style={[styles.navActions, compact && styles.compactNavActions]}>
            <Link href="/" asChild><Pressable accessibilityRole="link"><Text style={[styles.navLink, { fontSize: 13 * prefs.fontScale }]}>{t(prefs.language, 'elections')}</Text></Pressable></Link>
            <Link href="/roadmap" asChild><Pressable accessibilityRole="link"><Text style={[styles.navLink, { fontSize: 13 * prefs.fontScale }]}>{t(prefs.language, 'roadmap')}</Text></Pressable></Link>
            <Link href="/verify" asChild><Pressable accessibilityRole="link"><Text style={[styles.navLink, { fontSize: 13 * prefs.fontScale }]}>{compact ? 'VVPAT' : t(prefs.language, 'verify')}</Text></Pressable></Link>
            <Link href="/admin" asChild><Pressable accessibilityRole="link"><Text style={[styles.navLink, { fontSize: 13 * prefs.fontScale }]}>{t(prefs.language, 'admin')}</Text></Pressable></Link>
            {voter ? (
              <Pressable onPress={signOut} accessibilityRole="button" style={styles.navButton}>
                <Text style={[styles.navButtonText, { fontSize: 12 * prefs.fontScale }]}>{t(prefs.language, 'signOut')}</Text>
              </Pressable>
            ) : (
              <Link href="/login" asChild>
                <Pressable accessibilityRole="link" style={styles.navButton}><Text style={[styles.navButtonText, { fontSize: 12 * prefs.fontScale }]}>{t(prefs.language, 'signIn')}</Text></Pressable>
              </Link>
            )}
          </View>
        </View>
        {scroll ? <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{body}</ScrollView> : body}
      </View>
    </SafeAreaView>
  );
}

export function ActionButton({
  label,
  onPress,
  disabled = false,
  secondary = false,
  danger = false,
}: {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  secondary?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary && styles.secondaryButton,
        danger && styles.dangerButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressedButton,
      ]}>
      <Text style={[styles.actionText, secondary && styles.secondaryText, danger && styles.dangerText]}>{label}</Text>
    </Pressable>
  );
}

export function Notice({ tone = 'warn', text }: { tone?: 'warn' | 'info'; text: string }) {
  const palette = tone === 'info' ? { bg: colors.blue, fg: colors.blueInk } : { bg: colors.amber, fg: '#755216' };
  return (
    <View style={[styles.notice, { backgroundColor: palette.bg }]}>
      <Text style={[styles.noticeText, { color: palette.fg }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  page: { width: '100%', maxWidth: 1200, alignSelf: 'center', flex: 1 },
  scroll: { flexGrow: 1 },
  nav: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.border, flexWrap: 'wrap', gap: 8, paddingVertical: 8 },
  navContrast: { borderBottomColor: '#000' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  brandMarkText: { fontSize: 18 },
  brandText: { color: colors.ink, fontWeight: '800' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' },
  compactNavActions: { gap: 8 },
  navLink: { color: colors.muted, fontWeight: '600' },
  navButton: { backgroundColor: colors.green, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 13 },
  navButtonText: { color: 'white', fontWeight: '700' },
  body: { flex: 1, width: '100%', maxWidth: 1040, alignSelf: 'center', paddingTop: 24, paddingBottom: 20 },
  controls: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, borderRadius: 14, padding: 12, marginBottom: 18, gap: 8 },
  controlsContrast: { borderColor: '#000' },
  controlLabel: { color: colors.muted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#fff' },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { color: colors.ink, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  moreLang: { color: colors.muted },
  pageHeading: { marginBottom: 18 },
  eyebrow: { color: colors.green, letterSpacing: 1.5, fontWeight: '800', marginBottom: 8 },
  pageTitle: { color: colors.ink, fontWeight: '800' },
  footer: { color: colors.muted, textAlign: 'center', marginTop: 24 },
  actionButton: { backgroundColor: colors.green, minHeight: 48, borderRadius: 13, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: 'white', fontWeight: '700', fontSize: 14 },
  secondaryButton: { backgroundColor: colors.mint },
  secondaryText: { color: colors.greenDark },
  dangerButton: { backgroundColor: '#fdecea' },
  dangerText: { color: colors.red },
  disabledButton: { opacity: 0.48 },
  pressedButton: { opacity: 0.84 },
  notice: { borderRadius: 12, padding: 13, marginBottom: 14 },
  noticeText: { fontSize: 12, lineHeight: 18 },
});
