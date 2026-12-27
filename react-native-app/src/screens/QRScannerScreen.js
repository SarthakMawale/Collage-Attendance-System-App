import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useCodeScanner } from 'react-native-vision-camera';
import { api, getErrorMessage } from '../api/client';
import { Button, Card, ErrorText } from '../components/UI';
import { theme } from '../theme';

export function QRScannerScreen() {
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const [locked, setLocked] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { if (!hasPermission) requestPermission(); }, [hasPermission, requestPermission]);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: async codes => {
      if (locked || !codes.length) return;
      setLocked(true); setError(''); setResult('');
      try {
        const payload = codes[0].value;
        const response = await api.post('/attendance/scan', { qrData: payload });
        setResult(response.data?.message || 'Attendance scan submitted successfully.');
      } catch (e) { setError(getErrorMessage(e)); }
    }
  });

  if (!hasPermission) return <View style={styles.center}><Text style={styles.title}>Camera permission needed</Text><Button title="Allow camera" onPress={requestPermission} /></View>;
  if (!device) return <View style={styles.center}><ActivityIndicator color={theme.primary} /><Text style={styles.sub}>Looking for a camera…</Text></View>;

  return <View style={styles.page}>
    <Text style={styles.title}>Scan student QR</Text>
    <Text style={styles.sub}>Place the student’s QR code inside the camera frame.</Text>
    <View style={styles.cameraWrap}>
      <Camera style={StyleSheet.absoluteFill} device={device} isActive={!locked} codeScanner={codeScanner} />
    </View>
    {result ? <Card><Text style={styles.success}>{result}</Text><Button title="Scan another" onPress={() => { setLocked(false); setResult(''); }} /></Card> : null}
    <ErrorText message={error} />
    {locked && !result && !error ? <Button title="Try another scan" variant="secondary" onPress={() => setLocked(false)} /> : null}
  </View>;
}
const styles = StyleSheet.create({ page: { flex: 1, padding: 20, gap: 14 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }, title: { color: theme.ink, fontWeight: '900', fontSize: 22 }, sub: { color: theme.muted, lineHeight: 20 }, cameraWrap: { height: 390, borderRadius: 22, overflow: 'hidden', backgroundColor: '#101827' }, success: { color: theme.teal, fontWeight: '800' } });