import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../../styles/globalStyles';
import { Link, useFocusEffect } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Banner } from '../../components/banner';
import { ANDROID_RIESGOS } from '../../utils/apiConfig';
import { apiFetch } from '../../utils/api';
import { getPendientes } from '../../utils/riesgoQueue';
import { syncPendingRiesgos } from '../../utils/syncRiesgos';

const { useRouter } = require('expo-router');
const PAGE_SIZE = 10;
export default function Buscar() {
  const router = useRouter();
  const [riesgos, setRiesgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [userId, setUserId] = useState(null);
  const [pendientes, setPendientes] = useState([]);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  const loadPendientes = useCallback(async () => {
    const list = await getPendientes();
    setPendientes(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPendientes();
    }, [loadPendientes])
  );

  const loadRiesgos = useCallback(async (targetPage, replace = false) => {
    if (!userId) return;
    if (replace) setLoading(true); else setLoadingMore(true);
    setError(null);
    try {
      const url = `${ANDROID_RIESGOS}?user_id=${userId}&page=${targetPage}&per_page=${PAGE_SIZE}${
        debouncedQuery ? `&q=${encodeURIComponent(debouncedQuery)}` : ''
      }`;
      const res = await apiFetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const items = Array.isArray(data.data) ? data.data : [];
      setRiesgos(prev => replace ? items : [...prev, ...items]);
      setPage(targetPage);
      setHasMore(targetPage < (data.last_page || 1));
    } catch (e) {
      setError(e.message);
    } finally {
      if (replace) setLoading(false); else setLoadingMore(false);
    }
  }, [userId, debouncedQuery]);

  useEffect(() => {
    if (userId) loadRiesgos(1, true);
  }, [userId, debouncedQuery, loadRiesgos]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) {
          router.replace('/');
          return;
        }
        const user = JSON.parse(raw);
        setUserId(user.id || null);
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
        router.replace('/');
      }
    })();
  }, [router]);

  const onSyncNow = async () => {
    setActionLoading('sync');
    try {
      const { synced, failed } = await syncPendingRiesgos();
      await loadPendientes();
      if (synced > 0 && userId) loadRiesgos(1, true);
      alert(
        'Sincronización',
        `Se subieron ${synced} riesgo(s) a internet.${failed > 0 ? ` ${failed} quedaron pendientes.` : ''}`
      );
    } catch (e) {
      console.warn('Error sincronizando:', e);
      alert('Error', 'No se pudo sincronizar');
    } finally {
      setActionLoading(null);
    }
  };

  const onRefresh = useCallback(async () => {
    if (!userId) return;
    setRefreshing(true);
    await loadRiesgos(1, true);
    setRefreshing(false);
  }, [userId, loadRiesgos]);

  const onEndReached = useCallback(() => {
    if (!hasMore || loading || loadingMore) return;
    loadRiesgos(page + 1, false);
  }, [hasMore, loading, loadingMore, page, loadRiesgos]);

  const renderItem = ({ item }) => (
    <View style={globalStyles.itemList}>
      <View style={{flexDirection:'column',justifyContent:'space-between',width:'70%'}}>
        <View style={{width:'100%'}}>
          <Text style={{fontWeight:'700'}}> ID: {item.id} - {item.tipo?.nombre || '—'} - {item.municipio?.nombre || '—'}</Text>
          <Text style={{color:'#666',fontSize:12}}>{item.fecha}</Text>
        </View>
        <View style={{width:'100%'}}>
          <Text style={{marginTop:6,width:'100%'}}>{item.descripcion}</Text>
        </View>
      </View>
      <View style={{flexDirection:'column',justifyContent:'space-between',alignItems:'flex-end',width:'30%',minWidth:80}} >
        <View style={{flexDirection:'row',marginTop:8,justifyContent:'flex-end',width:'30%'}} >
          <Pressable onPress={() => router.push(`/riesgos/${item.id}`)} style={globalStyles.botonList}>
            <FontAwesome name="pencil" size={20} color="white" />
          </Pressable>
          <Pressable onPress={() => router.push(`/riesgos/eliminar?id=${item.id}`)} style={[globalStyles.botonList,{ backgroundColor:'red' }]}>
            <FontAwesome name="trash" size={20} color="white" />
          </Pressable>
        </View>
      </View>
    </View>
  );

  const header = (
    <View style={globalStyles.containerSecondary}>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',width:'100%',marginBottom:10}}>
        <Link href="/riesgos/registrar" style={globalStyles.itemMenu}>
          <Text>
            <FontAwesome name="plus" size={18} /> Registrar
          </Text>
        </Link>
      </View>
      {pendientes.length > 0 && (
        <View style={{ width:'100%', backgroundColor:'#fff3cd', padding:12, borderRadius:8, marginBottom:10 }}>
          <Text style={{ fontWeight:'700', color:'#856404' }}>
            {pendientes.length} riesgo(s) pendiente(s) de subir
          </Text>
          <Pressable
            style={[globalStyles.button, { marginTop: 8 }, actionLoading === 'sync' && { opacity: 0.7 }]}
            onPress={onSyncNow}
            disabled={actionLoading !== null}
          >
            {actionLoading === 'sync' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={globalStyles.buttonText}>Sincronizar ahora</Text>
            )}
          </Pressable>
        </View>
      )}
      <TextInput
        style={globalStyles.input}
        placeholder="Buscar Riesgo"
        value={query}
        onChangeText={setQuery}
        textContentType="none"
        keyboardType="default"
        autoCapitalize="none"
      />
      {loading && <ActivityIndicator style={{marginTop:12}} />}
      {error && <Text style={{color:'red',marginTop:12}}>Error: {error}</Text>}
    </View>
  );

  const footer = loadingMore ? (
    <ActivityIndicator style={{ marginVertical: 12 }} />
  ) : null;

  return (
    <View style={globalStyles.container}>
      <Banner />
      <FlatList
        data={riesgos}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={!loading && !error ? <Text style={{color:'#666',marginTop:12,textAlign:'center'}}>No hay registros.</Text> : null}
        ListFooterComponent={footer}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20 }}
      />
    </View>
  );
}