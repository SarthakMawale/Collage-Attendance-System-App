import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Card, ErrorText, Field, SectionTitle } from '../components/UI';
import { theme } from '../theme';

export function DirectoryScreen() {
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true); setError('');
      try {
        if (role === 'ADMIN') {
          const [u, c] = await Promise.all([api.get('/users'), api.get('/classes')]);
          setUsers(u.data.users || []); setClasses(c.data.classes || []);
        } else {
          const c = await api.get('/teacher/classes');
          setClasses(c.data.classes || []);
        }
      } catch (e) { setError(getErrorMessage(e)); }
      finally { setLoading(false); }
    })();
  }, [role]);

  const filtered = users.filter(x => [x.name, x.email, x.rollNo, x.role].join(' ').toLowerCase().includes(query.toLowerCase()));
  return <ScrollView contentContainerStyle={styles.page}>
    <Text style={styles.heading}>{role === 'ADMIN' ? 'People directory' : 'Your teaching classes'}</Text>
    <Text style={styles.sub}>{role === 'ADMIN' ? 'Manage the campus community at a glance.' : 'Classes assigned to your teacher account.'}</Text>
    {role === 'ADMIN' ? <Field value={query} onChangeText={setQuery} placeholder="Search name, email or roll number" /> : null}
    <ErrorText message={error} />
    {loading ? <ActivityIndicator color={theme.primary} /> : <>
      {role === 'ADMIN' ? <SectionTitle title={`Users · ${filtered.length}`} /> : null}
      {role === 'ADMIN' ? filtered.map(item => <Card key={item.id} style={styles.item}>
        <View style={styles.row}><Text style={styles.name}>{item.name}</Text><Text style={styles.role}>{item.role}</Text></View>
        <Text style={styles.meta}>{item.email}</Text><Text style={styles.meta}>Roll no: {item.rollNo || '—'}  ·  {item.className || 'No class'}</Text>
      </Card>) : null}
      <SectionTitle title={`Classes · ${classes.length}`} />
      {classes.map((item, i) => <Card key={item.id || i} style={styles.item}>
        <Text style={styles.name}>{item.name || item.class_name || 'Class'}</Text>
        <Text style={styles.meta}>Semester {item.semester || '—'} · {item.total_students ?? item.totalStudents ?? '—'} students</Text>
      </Card>)}
      {!users.length && !classes.length ? <Card><Text style={styles.meta}>No records returned for this account.</Text></Card> : null}
    </>}
  </ScrollView>;
}
const styles = StyleSheet.create({
  page: { padding: 20, gap: 14 }, heading: { fontSize: 25, fontWeight: '900', color: theme.ink },
  sub: { color: theme.muted, marginTop: -8 }, item: { padding: 15 }, row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { color: theme.ink, fontWeight: '800', fontSize: 15, flex: 1 }, role: { color: theme.primary, fontSize: 11, fontWeight: '900' },
  meta: { color: theme.muted, fontSize: 12 }
});