import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'riesgos_pendientes';

export const getPendientes = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (e) {
    console.warn('Error leyendo cola de riesgos:', e);
    return [];
  }
};

export const setPendientes = async (list) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn('Error guardando cola de riesgos:', e);
  }
};

export const enqueueRiesgo = async (payload) => {
  const pendientes = await getPendientes();
  pendientes.push(payload);
  await setPendientes(pendientes);
  return pendientes;
};

export const removeRiesgo = async (id) => {
  const pendientes = await getPendientes();
  const next = pendientes.filter((r) => r.id !== id);
  await setPendientes(next);
  return next;
};

export const updateRiesgo = async (id, changes) => {
  const pendientes = await getPendientes();
  const next = pendientes.map((r) => (r.id === id ? { ...r, ...changes } : r));
  await setPendientes(next);
  return next;
};

export const countPendientes = async () => {
  const pendientes = await getPendientes();
  return pendientes.length;
};
