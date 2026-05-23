import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn('getUser error', e);
    return null;
  }
}

export async function isLoggedIn() {
  const user = await getUser();
  return !!user;
}

export async function logout() {
  try {
    await AsyncStorage.removeItem('user');
    return true;
  } catch (e) {
    console.warn('logout error', e);
    return false;
  }
}

export default { getUser, isLoggedIn, logout };
