import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../styles/globalStyles';
import confirmAction from '../utils/confirm';
const { useRouter } = require('expo-router');

export default function Cerrar() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const ok = await confirmAction('¿Deseas cerrar sesión?');
        if (!ok) {
          router.back();
          return;
        }

        await AsyncStorage.removeItem('user');
        console.log('Sesión destruida: user eliminado');
        setTimeout(() => router.replace('/'), 300);
      } catch (e) {
        console.warn('Error al borrar sesión:', e);
        Alert.alert('Error', 'No se pudo cerrar sesión');
        router.replace('/');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <View style={globalStyles.containerSmall}>
      {loading ? (
        <View style={{alignItems:'center'}}>
          <ActivityIndicator />
          <Text style={{marginTop:10}}>Cerrando sesión...</Text>
        </View>
      ) : (
        <Text>Redirigiendo...</Text>
      )}
    </View>
  );
}
