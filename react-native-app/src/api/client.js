import axios from 'axios';
import * as Keychain from 'react-native-keychain';

// Set API_BASE_URL to your deployed backend origin. Keep JWT secrets on the server only.
export const API_BASE_URL = 'https://your-existing-attendance-api.example.com';

export async function saveToken(token) {
  await Keychain.setGenericPassword('attendance', token, { service: 'attendance_token' });
}
export async function readToken() {
  const credentials = await Keychain.getGenericPassword({ service: 'attendance_token' });
  return credentials ? credentials.password : null;
}
export async function clearToken() {
  await Keychain.resetGenericPassword({ service: 'attendance_token' });
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' }
});

api.interceptors.request.use(async config => {
  const token = await readToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) await clearToken();
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return error?.response?.data?.error || error?.response?.data?.message ||
    error?.message || 'Something went wrong. Please try again.';
}