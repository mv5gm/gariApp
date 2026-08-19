import React, { useEffect, useRef } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import NetInfo from '@react-native-community/netinfo';
import { syncPendingRiesgos } from '../utils/syncRiesgos';

export default function Layout() {
  const prevConnectedRef = useRef(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = state.isConnected === true && state.isInternetReachable !== false;

      // Primera notificación (estado inicial al abrir la app): solo se registra,
      // no se sincroniza. Así se evita el auto-registro al recargar la página.
      if (prevConnectedRef.current === null) {
        prevConnectedRef.current = state.isConnected;
        return;
      }

      const wasOffline = prevConnectedRef.current === false;
      prevConnectedRef.current = state.isConnected;

      // Solo sincronizar cuando la conexión vuelve (offline -> online).
      if (!online || !wasOffline) return;

      syncPendingRiesgos()
        .then(({ synced }) => {
          if (synced > 0) console.log(`Sincronizados ${synced} riesgo(s) pendiente(s)`);
        })
        .catch((e) => console.warn('Error en sincronización automática:', e));
    });
    return unsubscribe;
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}