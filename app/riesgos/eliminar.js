import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../../styles/globalStyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import confirmAction from '../../utils/confirm';
import { API_BASE } from '../../utils/apiConfig';
import { apiFetch } from '../../utils/api';

export default function Eliminar() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = params.id;
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const ok = await confirmAction('¿Deseas eliminar este riesgo?');
                if (!ok) {
                    router.replace('/riesgos/buscar');
                    return;
                }

                if (!id) {
                    Alert.alert('Error', 'ID no especificado');
                    router.replace('/riesgos/buscar');
                    return;
                }

                const rawUser = await AsyncStorage.getItem('user');
                const user = rawUser ? JSON.parse(rawUser) : null;
                const userId = user?.id ?? user?.user_id ?? null;

                if (!userId) {
                    Alert.alert('Error', 'Usuario no especificado');
                    router.replace('/');
                    return;
                }

                const res = await apiFetch(
                    `${API_BASE}/androidRiesgos/${id}?user_id=${encodeURIComponent(userId)}`,
                    { method: 'DELETE' }
                );
                if (!res.ok) throw new Error('Error eliminando');
                Alert.alert('Eliminado', 'Riesgo eliminado correctamente');
                router.replace('/riesgos/buscar');
            } catch (e) {
                console.warn('Eliminar error', e);
                Alert.alert('Error', 'No se pudo eliminar');
                router.replace('/riesgos/buscar');
            } finally {
                setLoading(false);
            }
        })();
    }, [id, router]);

    return (
        <View style={globalStyles.containerSmall}>
            {loading ? <ActivityIndicator /> : <Text>Procesando...</Text>}
        </View>
    );
}