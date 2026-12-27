import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button, Card, ErrorText, Field } from '../components/UI';
import { getErrorMessage } from '../api/client';
import { theme } from '../theme';

export function LoginScreen() {
  const { login } = useAuth();
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!identity.trim() || !password) return setError('Enter your email / roll number and password.');
    setLoading(true); setError('');
    try { await login(identity, password); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  };

  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.brand}>
        <View style={styles.logo}><Text style={{ fontSize: 29 }}>🎓</Text></View>
        <Text style={styles.brandName}>Campus<span> Attendance</span></Text>
        <Text style={styles.subtitle}>A smarter way to stay connected to your campus.</Text>
      </View>
      <Card style={styles.form}>
        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.copy}>Sign in with your college account to continue.</Text>
        <Field label="EMAIL OR ROLL NUMBER" value={identity} onChangeText={setIdentity} placeholder="Enter email or roll number" autoCapitalize="none" autoCorrect={false} />
        <Field label="PASSWORD" value={password} onChangeText={setPassword} placeholder="Enter your password" secureTextEntry onSubmitEditing={submit} />
        <ErrorText message={error} />
        <Button title="Sign in" onPress={submit} loading={loading} />
        <Text style={styles.note}>Your account role and access are verified by the existing college server.</Text>
      </Card>
      <Text style={styles.footer}>CAMPUS ATTENDANCE  ·  STUDENT • TEACHER • ADMIN</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 28 },
  brand: { alignItems: 'center', gap: 10 },
  logo: { width: 72, height: 72, borderRadius: 23, backgroundColor: theme.primarySoft, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 28, fontWeight: '900', color: theme.ink },
  subtitle: { color: theme.muted, textAlign: 'center', lineHeight: 21 },
  form: { padding: 22, gap: 17 },
  heading: { fontSize: 24, fontWeight: '900', color: theme.ink },
  copy: { color: theme.muted, marginTop: -10 },
  note: { color: theme.muted, fontSize: 11, textAlign: 'center', lineHeight: 17 },
  footer: { textAlign: 'center', color: '#A1A9B8', fontSize: 10, fontWeight: '700', letterSpacing: 1 }
});