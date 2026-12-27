import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../api/client';
import { Button, Card, ErrorText, SectionTitle, StatCard } from '../components/UI';
import { theme } from '../theme';

export function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState({ users: 0, classes: 0 });
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const role = (user?.role || 'STUDENT').toUpperCase();

  const load = useCallback(async () => {
    setError('');
    try {
      const tasks = [api.get('/notices')];
      if (role === 'ADMIN') tasks.push(api.get('/users'), api.get('/classes'));
      if (role === 'TEACHER') tasks.push(api.get('/teacher/classes'));
      const results = await Promise.allSettled(tasks);
      const noticeResult = results[0];
      if (noticeResult.status === 'fulfilled') {
        const payload = noticeResult.value.data;
        setNotices(Array.isArray(payload) ? payload.slice(0, 3) : (payload.notices || []).slice(0, 3));
      }
      if (role === 'ADMIN') {
        const users = results[1]?.status === 'fulfilled' ? results[1].value.data.users || [] : [];
        const classes = results[2]?.status === 'fulfilled' ? results[2].value.data.classes || [] : [];
        setSummary({ users: users.length, classes: classes.length });
      } else if (role === 'TEACHER') {
        const classes = results[1]?.status === 'fulfilled' ? results[1].value.data.classes || [] : [];
        setSummary({ users: classes.length, classes: classes.length });
      }
    } catch (e) { setError(getErrorMessage(e)); }
  }, [role]);

  useEffect(() => { load(); }, [load]);
  const refresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const actions = role === 'ADMIN'
    ? [{ title: 'Manage people', icon: '👥', screen: 'Directory' }, { title: 'Reports & attendance', icon: '📊', screen: 'Attendance' }, { title: 'Campus notices', icon: '📣', screen: 'Notices' }]
    : role === 'TEACHER'
    ? [{ title: 'My classes', icon: '🏫', screen: 'Directory' }, { title: 'Mark attendance', icon: '📷', screen: 'Attendance' }, { title: 'Scan student QR', icon: '▦', screen: 'QRScanner' }, { title: 'Notices', icon: '📣', screen: 'Notices' }]
    : [{ title: 'My attendance', icon: '📅', screen: 'Attendance' }, { title: 'My QR code', icon: '▦', screen: 'Attendance' }, { title: 'Campus notices', icon: '📣', screen: 'Notices' }];

  return <ScrollView style={styles.page} contentContainerStyle={styles.content}
    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} />}>
    <View style={styles.top}>
      <View><Text style={styles.eyebrow}>CAMPUS ATTENDANCE</Text><Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'there'} 👋</Text><Text style={styles.sub}>{role.charAt(0) + role.slice(1).toLowerCase()} workspace</Text></View>
      <Text onPress={() => navigation.navigate('Profile')} style={styles.avatar}>{(user?.name || 'U').slice(0,1).toUpperCase()}</Text>
    </View>
    <Card style={styles.hero}>
      <Text style={styles.heroKicker}>YOUR CAMPUS, IN SYNC</Text>
      <Text style={styles.heroTitle}>{role === 'STUDENT' ? 'Keep your attendance on track.' : role === 'TEACHER' ? 'Make every class count.' : 'A clear view of your campus.'}</Text>
      <Text style={styles.heroCopy}>Access the tools and updates you need, all in one place.</Text>
      <Button title="View notices" variant="secondary" onPress={() => navigation.navigate('Notices')} />
    </Card>
    {role !== 'STUDENT' ? <View style={styles.stats}>
      <StatCard label={role === 'ADMIN' ? 'Active users' : 'Assigned classes'} value={summary.users} tint={theme.primarySoft} />
      <StatCard label="Classes" value={summary.classes} tint={theme.tealSoft} />
    </View> : null}
    <ErrorText message={error} />
    <SectionTitle title="Quick actions" />
    <View style={styles.actions}>
      {actions.map(item => <Text key={item.title} onPress={() => navigation.navigate(item.screen)} style={styles.action}>
        <Text style={styles.actionIcon}>{item.icon}</Text>{'\n'}<Text style={styles.actionTitle}>{item.title}</Text>
      </Text>)}
    </View>
    <SectionTitle title="Latest notices" action="See all" onAction={() => navigation.navigate('Notices')} />
    {notices.length ? notices.map((notice, i) => <Card key={notice.id || i} style={{ padding: 15 }}>
      <Text style={styles.noticeTitle}>{notice.title || notice.subject || 'Campus update'}</Text>
      <Text style={styles.noticeBody} numberOfLines={2}>{notice.message || notice.description || notice.content || 'Open notices to read the full update.'}</Text>
    </Card>) : <Card><Text style={styles.noticeBody}>No recent notices to display.</Text></Card>}
    <Button title="Sign out" variant="secondary" onPress={logout} />
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg }, content: { padding: 20, gap: 16, paddingBottom: 34 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: theme.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  greeting: { color: theme.ink, fontSize: 27, fontWeight: '900', marginTop: 4 },
  sub: { color: theme.muted, marginTop: 2 }, avatar: { width: 48, height: 48, borderRadius: 17, backgroundColor: theme.primarySoft, color: theme.primary, textAlign: 'center', textAlignVertical: 'center', fontWeight: '900', fontSize: 20 },
  hero: { backgroundColor: theme.dark, borderColor: theme.dark, padding: 21, gap: 11 },
  heroKicker: { color: '#A9B9FF', fontSize: 10, fontWeight: '900', letterSpacing: 1.3 },
  heroTitle: { color: '#fff', fontSize: 24, fontWeight: '900', lineHeight: 30 },
  heroCopy: { color: '#C1C9DA', lineHeight: 20, marginBottom: 5 },
  stats: { flexDirection: 'row', gap: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { width: '48%', minHeight: 105, borderRadius: 17, padding: 15, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, color: theme.ink },
  actionIcon: { fontSize: 22 }, actionTitle: { fontSize: 13, fontWeight: '800', color: theme.ink },
  noticeTitle: { fontWeight: '800', color: theme.ink }, noticeBody: { color: theme.muted, lineHeight: 19 }
});