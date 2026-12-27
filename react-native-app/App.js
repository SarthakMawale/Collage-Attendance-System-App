import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { DirectoryScreen } from './src/screens/DirectoryScreen';
import { AttendanceScreen } from './src/screens/AttendanceScreen';
import { NoticesScreen } from './src/screens/NoticesScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { QRScannerScreen } from './src/screens/QRScannerScreen';
import { theme } from './src/theme';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user, bootstrapping } = useAuth();
  if (bootstrapping) return null;
  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor={theme.bg} />
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: theme.bg },
        headerShadowVisible: false,
        headerTintColor: theme.ink,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: theme.bg }
      }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Directory" component={DirectoryScreen} options={{ title: 'People & classes' }} />
            <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: 'Attendance' }} />
            <Stack.Screen name="Notices" component={NoticesScreen} options={{ title: 'Campus notices' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My profile' }} />
            <Stack.Screen name="QRScanner" component={QRScannerScreen} options={{ title: 'Scan student QR' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return <AuthProvider><RootNavigator /></AuthProvider>;
}