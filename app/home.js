import React, { useEffect, useState, useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet, ActivityIndicator } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles, { colors } from '../styles/globalStyles';
import { useFocusEffect } from "expo-router";
import { Banner } from '../components/banner';
import { ANDROID_RIESGOS } from '../utils/apiConfig';
import { apiFetch } from '../utils/api';
import { getPendientes } from '../utils/riesgoQueue';

const { useRouter } = require('expo-router');

const PER_PAGE = 50;

// Fallback para riesgos guardados sin conexión cuyo tipo aún no aparece sincronizado
const TIPO_NOMBRES_OFFLINE = {
  4: 'Inundacion',
  5: 'Deslave',
  6: 'Incendio forestal',
  7: 'Tendidio electrico',
  8: 'Falla vial',
  9: 'Estructural',
  10: 'Incendio',
  11: 'Vertedero',
  12: 'Obstruccion de drenaje',
};

export default function Home() {
  const [userName, setUserName] = useState(null);
  const [userId, setUserId] = useState(null);
  const [stats, setStats] = useState({ total: 0, pendientes: 0, porTipo: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) {
          // no logeado -> redirigir al login
          router.replace('/');
          return;
        }
        const user = JSON.parse(raw);
        setUserName(user.name || user.nombre || null);
        setUserId(user.id ?? user.user_id ?? null);
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
        router.replace('/');
      }
    })();
  }, [router]);

  const cargarEstadisticas = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      // Descargar todos los riesgos del usuario (paginado)
      let page = 1;
      let lastPage = 1;
      let serverTotal = 0;
      const items = [];
      do {
        const res = await apiFetch(
          `${ANDROID_RIESGOS}?user_id=${userId}&page=${page}&per_page=${PER_PAGE}`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const arr = Array.isArray(data.data) ? data.data : [];
        items.push(...arr);
        serverTotal = Number(data.total) || items.length;
        lastPage = Number(data.last_page) || 1;
        page++;
      } while (page <= lastPage);

      // Conteo por tipo (sincronizados)
      const conteos = new Map(); // nombre -> cantidad
      const nombresPorId = new Map(); // tipo_id -> nombre
      for (const item of items) {
        const nombre = item.tipo?.nombre || 'Sin tipo';
        if (item.tipo?.id != null) nombresPorId.set(item.tipo.id, nombre);
        conteos.set(nombre, (conteos.get(nombre) || 0) + 1);
      }

      // Sumar los riesgos pendientes guardados sin conexión
      const pendientes = await getPendientes();
      for (const p of pendientes) {
        const nombre =
          nombresPorId.get(p.tipo_id) || TIPO_NOMBRES_OFFLINE[p.tipo_id] || 'Sin tipo';
        conteos.set(nombre, (conteos.get(nombre) || 0) + 1);
      }

      const porTipo = Array.from(conteos, ([nombre, cantidad]) => ({ nombre, cantidad }))
        .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre));

      setStats({
        total: serverTotal + pendientes.length,
        pendientes: pendientes.length,
        porTipo,
      });
    } catch (e) {
      console.warn('Error cargando estadísticas:', e);
      setError('No se pudieron cargar las estadísticas.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      cargarEstadisticas();
    }, [cargarEstadisticas])
  );

  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.containerSmall}>
        <Banner />
        <View style={{width: '90%',marginTop: 20, alignItems: 'center'}}>
          <Text style={styles.titulo}>Estadísticas de tus riesgos</Text>

          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : (
            <>
              <Text >
                Total de riesgos: <Text>{stats.total}</Text>
              </Text>

              {stats.pendientes > 0 && (
                <View style={styles.pendientesBadge}>
                  <Text style={styles.pendientesTexto}>
                    {stats.pendientes} pendiente(s) de subir
                  </Text>
                </View>
              )}

              {stats.porTipo.length === 0 ? (
                <Text style={styles.sinDatos}>Aún no tienes riesgos registrados.</Text>
              ) : (
                <View style={styles.tabla}>
                  <View style={[styles.fila, styles.filaHeader]}>
                    <Text style={[styles.celdaTipo, styles.textoHeader]} numberOfLines={1}>
                      Tipo de riesgo
                    </Text>
                    <Text style={[styles.celdaCantidad, styles.textoHeader]}>Cantidad</Text>
                  </View>
                  {stats.porTipo.map((fila) => (
                    <View key={fila.nombre} style={styles.fila}>
                      <Text style={styles.celdaTipo} numberOfLines={1}>
                        {fila.nombre}
                      </Text>
                      <Text style={styles.celdaCantidad}>{fila.cantidad}</Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '90%',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  total: {
    fontSize: 14,
    color: '#374151',
  },
  totalNumero: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.secondary,
  },
  pendientesBadge: {
    marginTop: 6,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pendientesTexto: {
    color: '#856404',
    fontWeight: '600',
    fontSize: 12,
  },
  sinDatos: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
  tabla: {
    width: '100%',
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filaHeader: {
    backgroundColor: colors.surface,
  },
  textoHeader: {
    fontWeight: '700',
    color: colors.primary,
  },
  celdaTipo: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
  },
  celdaCantidad: {
    marginLeft: 10,
    minWidth: 30,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  error: {
    color: 'red',
    marginVertical: 12,
    textAlign: 'center',
    fontSize: 13,
  },
});
