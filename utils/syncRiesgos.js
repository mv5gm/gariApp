import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import NetInfo from '@react-native-community/netinfo';
import { apiFetch } from './api';
import { ANDROID_RIESGOS } from './apiConfig';
import { getPendientes, removeRiesgo, updateRiesgo } from './riesgoQueue';
import { buildRiesgoFormData } from './riesgoForm';

export const isConnected = async () => {
  try {
    const state = await NetInfo.fetch();
    return !!(state.isConnected && state.isInternetReachable !== false);
  } catch (e) {
    console.warn('Error consultando NetInfo:', e);
    return true;
  }
};

const cleanupImagenesOffline = async (riesgo) => {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) return;
  const dir = `${FileSystem.documentDirectory}pendientes`;
  for (const f of riesgo.imagenes || []) {
    if (f && f.uri && f.uri.startsWith(dir)) {
      try {
        await FileSystem.deleteAsync(f.uri, { idempotent: true });
      } catch (e) {
        console.warn('Error limpiando imagen offline:', e);
      }
    }
  }
};

let syncInProgress = false;

export const syncPendingRiesgos = async () => {
  if (syncInProgress) {
    console.log('Sync de riesgos ya en curso, omitiendo ejecución');
    return { synced: 0, failed: 0 };
  }
  syncInProgress = true;
  try {
    const pendientes = await getPendientes();
    if (pendientes.length === 0) return { synced: 0, failed: 0 };

    let synced = 0;
    let failed = 0;

    for (const r of pendientes) {
      try {
        const form = buildRiesgoFormData(r);
        const res = await apiFetch(ANDROID_RIESGOS, { method: 'POST', body: form });
        const json = await res.json().catch(() => null);
        if (res.ok && json?.success === true) {
          await removeRiesgo(r.id);
          await cleanupImagenesOffline(r);
          synced++;
        } else {
          await updateRiesgo(r.id, { intentos: (r.intentos || 0) + 1 });
          failed++;
        }
      } catch (e) {
        console.warn('Error sincronizando riesgo:', r.id, e);
        await updateRiesgo(r.id, { intentos: (r.intentos || 0) + 1 });
        failed++;
      }
    }

    return { synced, failed };
  } finally {
    syncInProgress = false;
  }
};
