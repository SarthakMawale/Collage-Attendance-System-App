import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, Card } from '../components/UI';
import { theme } from '../theme';

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const rows = [['Full name', user?.name], ['Email', user?.email], ['Role', user?.role], ['Roll number', user?.rollNo], ['Mobile', user?.mobile], ['Class', user?.className], ['Subject', user?.subject]];
  return <ScrollView contentContainerStyle={styles.page}>
    <Card style={styles.profile}>
      <Text style={styles.avatar}>{(user?.name || 'U').slice(0,1).toUpperCase()}</Text>
      <Text style={styles.name}>{user?.name || 'Campus user'}</Text>
      <Text style={styles.role}>{user?.role || 'USER'}</Text>
    </Card>
    <Card>{rows.map(([label, value]) => <Text key={label} style={styles.line}><Text style={styles.label}>{label}{'\n'}</Text>{value || 'Not provided'}</Text>)}</Card>
    <Button title="Sign out" variant="secondary" onPress={logout} />
  </ScrollView>;
}
const styles = StyleSheet.create({ page: { padding: 20, gap: 15 }, profile: { alignItems: 'center', padding: 24 }, avatar: { width: 66, height: 66, borderRadius: 22, backgroundColor: theme.primarySoft, color: theme.primary, fontSize: 28, fontWeight: '900', textAlign: 'center', textAlignVertical: 'center' }, name: { color: theme.ink, fontWeight: '900', fontSize: 20 }, role: { color: theme.primary, fontWeight: '900', fontSize: 11, letterSpacing: 1 }, line: { color: theme.ink, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: theme.border }, label: { color: theme.muted, fontSize: 11 } });