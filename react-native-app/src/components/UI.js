import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from '../theme';

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, icon }) {
  const secondary = variant === 'secondary';
  return <Pressable disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, pressed && { opacity: .82 }, (disabled || loading) && { opacity: .55 }]}>
    {loading ? <ActivityIndicator color={secondary ? theme.primary : '#fff'} /> : <>
      {icon ? <Text style={[styles.buttonText, secondary && { color: theme.primary }]}>{icon} </Text> : null}
      <Text style={[styles.buttonText, secondary && { color: theme.primary }]}>{title}</Text>
    </>}
  </Pressable>;
}

export function Field({ label, ...props }) {
  return <View style={{ gap: 8 }}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput placeholderTextColor="#9AA3B5" style={styles.input} {...props} />
  </View>;
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, action, onAction }) {
  return <View style={styles.sectionRow}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action ? <Text onPress={onAction} style={styles.action}>{action}</Text> : null}
  </View>;
}

export function StatCard({ label, value, hint, tint = theme.primarySoft }) {
  return <View style={[styles.stat, { backgroundColor: tint }]}>
    <Text style={styles.statValue}>{String(value ?? '—')}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
  </View>;
}

export function ErrorText({ message }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.surface, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: theme.border, gap: 12 },
  button: { minHeight: 52, paddingHorizontal: 18, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  secondary: { backgroundColor: theme.primarySoft },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: { color: theme.ink, fontSize: 13, fontWeight: '700' },
  input: { backgroundColor: '#F8F9FC', borderWidth: 1, borderColor: theme.border, borderRadius: 13, paddingHorizontal: 15, paddingVertical: 14, fontSize: 15, color: theme.ink },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: theme.ink },
  action: { color: theme.primary, fontWeight: '700' },
  stat: { flex: 1, minWidth: 100, borderRadius: 17, padding: 15, gap: 5 },
  statValue: { color: theme.ink, fontWeight: '800', fontSize: 25 },
  statLabel: { color: theme.ink, fontWeight: '700', fontSize: 12 },
  statHint: { color: theme.muted, fontSize: 11 },
  error: { color: theme.red, fontSize: 13, lineHeight: 19 }
});