import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const webSession = new Map<string, string>();

// Browser values are memory-only. Production web auth should use a backend-issued
// HttpOnly, Secure, SameSite cookie; JavaScript cannot create HttpOnly cookies.
export const tokenStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return webSession.get(key) ?? null;
    }

    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      webSession.set(key, value);
      return;
    }

    await SecureStore.setItemAsync(key, value);
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      webSession.delete(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  },
};
