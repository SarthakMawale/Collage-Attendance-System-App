import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text } from 'react-native';
import { api, getErrorMessage } from '../api/client';
import { Card, ErrorText } from '../components/UI';
import { theme } from '../theme';

export function NoticesScreen() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/notices').then(({ data }) => setNotices(Array.isArray(data) ? data : data.notices || []))
      .catch(e => setError(getErrorMessage(e))).finally(() => setLoading(false));
  }, []);
  return <ScrollView contentContainerStyle={styles.page}>
    <Text style={styles.heading}>Campus notices</Text>
    <Text style={styles.sub}>Announcements and updates from your college.</Text>
    <ErrorText message={error} />
    {loading ? <ActivityIndicator color={theme.primary} /> : notices.length ? notices.map((item, i) => <Card key={item.id || i}>
      <Text style={styles.title}>{item.title || item.subject || 'Campus update'}</Text>
      <Text style={styles.body}>{item.message || item.description || item.content || 'No message content.'}</Text>
      <Text style={styles.date}>{item.created_at || item.date || ''}</Text>
    </Card>) : <Card><Text style={styles.sub}>There are no notices available.</Text></Card>}
  </ScrollView>;
}
const styles = StyleSheet.create({ page: { padding: 20, gap: 14 }, heading: { color: theme.ink, fontSize: 25, fontWeight: '900' }, sub: { color: theme.muted }, title: { color: theme.ink, fontWeight: '800', fontSize: 16 }, body: { color: theme.muted, lineHeight: 21 }, date: { color: theme.primary, fontSize: 11, fontWeight: '700' } });