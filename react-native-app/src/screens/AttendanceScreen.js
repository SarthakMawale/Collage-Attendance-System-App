import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Button, Card, ErrorText, Field, SectionTitle } from '../components/UI';
import { theme } from '../theme';

export function AttendanceScreen({ navigation }) {
  const { user } = useAuth();
  const role = (user?.role || '').toUpperCase();
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState(String(user?.id || ''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const loadStudentHistory = async id => {
    if (!id) return;
    setLoading(true); setError(''); setInfo('');
    try {
      const { data } = await api.get(`/attendance/student/${encodeURIComponent(id)}`);
      setRecords(Array.isArray(data) ? data : data.attendance || data.records || []);
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (role === 'STUDENT') loadStudentHistory(String(user?.id || ''));
    else if (role === 'ADMIN') {
      api.get('/users?role=STUDENT').then(({ data }) => setStudents(data.users || [])).catch(e => setError(getErrorMessage(e)));
    }
  }, [role, user?.id]);

  const exportReport = async period => {
    setLoading(true); setError(''); setInfo('');
    try {
      const { data } = await api.get(`/reports/${period}`);
      const count = Array.isArray(data) ? data.length : Object.keys(data || {}).length;
      setInfo(`${period[0].toUpperCase() + period.slice(1)} report loaded (${count} top-level entries).`);
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };

  return <ScrollView contentContainerStyle={styles.page}>
    <Text style={styles.heading}>{role === 'STUDENT' ? 'My attendance' : 'Attendance workspace'}</Text>
    <Text style={styles.sub}>{role === 'STUDENT' ? 'Your attendance history from the college server.' : 'Review attendance records and reporting data.'}</Text>
    {role === 'STUDENT' ? <Button title="Refresh attendance" variant="secondary" onPress={() => loadStudentHistory(String(user?.id || ''))} /> : null}
    {role === 'TEACHER' ? <Card><Text style={styles.cardTitle}>Take attendance</Text><Text style={styles.sub}>Scan a student QR code using the camera.</Text><Button title="Open QR scanner" onPress={() => navigation.navigate('QRScanner')} /></Card> : null}
    {role === 'ADMIN' ? <>
      <Card><Text style={styles.cardTitle}>Student attendance</Text><Field label="STUDENT ID" value={studentId} onChangeText={setStudentId} placeholder="Enter student ID" keyboardType="numeric" /><Button title="Load student history" onPress={() => loadStudentHistory(studentId)} /></Card>
      <SectionTitle title="Reports" />
      <View style={styles.reportRow}>{['daily', 'weekly', 'monthly'].map(p => <View key={p} style={{ flex: 1 }}><Button title={p[0].toUpperCase()+p.slice(1)} variant="secondary" onPress={() => exportReport(p)} /></View>)}</View>
      <Button title="Open CSV export endpoint" variant="secondary" onPress={() => setInfo('CSV export is available at GET /reports/export/csv. Add date filters supported by your backend when exporting.')}/>
    </> : null}
    <ErrorText message={error} />
    {info ? <Text style={styles.info}>{info}</Text> : null}
    {loading ? <ActivityIndicator color={theme.primary} /> : null}
    {records.length ? <>
      <SectionTitle title={`Attendance records · ${records.length}`} />
      {records.map((item, i) => <Card key={item.id || i} style={styles.record}>
        <View style={styles.reportRow}><Text style={styles.cardTitle}>{item.date || item.attendance_date || item.created_at || 'Attendance'}</Text><Text style={styles.status}>{item.status || item.attendance_status || 'Recorded'}</Text></View>
        <Text style={styles.sub}>{item.className || item.class_name || item.subject || ''}</Text>
      </Card>)}
    </> : !loading && role === 'STUDENT' ? <Card><Text style={styles.sub}>No attendance records returned yet.</Text></Card> : null}
  </ScrollView>;
}
const styles = StyleSheet.create({
  page: { padding: 20, gap: 15 }, heading: { color: theme.ink, fontSize: 25, fontWeight: '900' }, sub: { color: theme.muted, lineHeight: 19 },
  cardTitle: { color: theme.ink, fontWeight: '800', fontSize: 15 }, reportRow: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  info: { color: theme.teal, fontWeight: '700' }, status: { color: theme.teal, fontWeight: '800', fontSize: 12 }, record: { padding: 15 }
});