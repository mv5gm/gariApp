import React, { useEffect, useState, useCallback } from "react";
import { ScrollView,View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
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
export default function Buscar() {
  const router = useRouter();
  const [riesgos, setRiesgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [userName, setUserName] = useState(null);
  
  const [userId, setUserId] = useState(null);
  const [pendientes, setPendientes] = useState([]);
  const [syncing, setSyncing] = useState(false);

  const loadPendientes = useCallback(async () => {
    const list = await getPendientes();
    setPendientes(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPendientes();
    }, [loadPendientes])
  );

  const onSyncNow = async () => {
    setSyncing(true);
    try {
      const { synced, failed } = await syncPendingRiesgos();
      await loadPendientes();
      if (synced > 0 && userId) fetchRiesgos(userId);
      alert(
        'Sincronización',
        `Se subieron ${synced} riesgo(s) a internet.${failed > 0 ? ` ${failed} quedaron pendientes.` : ''}`
      );
    } catch (e) {
      console.warn('Error sincronizando:', e);
      alert('Error', 'No se pudo sincronizar');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) {
          router.replace('/');
          return;
        }
        const user = JSON.parse(raw);
        setUserName(user.name || user.nombre || null);
        
        setUserId(user.id || null);
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
        router.replace('/');
      }
    })();
  });

  // 3. Modificamos fetchRiesgos para que reciba el id del usuario por parámetro
  const fetchRiesgos = async (idUsuario) => {
    const idToQuery = idUsuario || userId;
    if (!idToQuery) return; // Si no hay ID disponible, cancelamos la petición

    setLoading(true);
    setError(null);
    try {
      // Concatenamos el parámetro ?user_id= a la URL de consulta
      const res = await apiFetch(`${ANDROID_RIESGOS}?user_id=${idToQuery}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRiesgos(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // 4. Segundo useEffect: Se dispara ÚNICAMENTE cuando el userId ya se cargó de AsyncStorage
  useEffect(() => {
    if (userId) {
      fetchRiesgos(userId);
    }
  }, [userId]);

  // 5. Ajustamos el evento de recarga (onRefresh)
  const onRefresh = async () => {
    if (!userId) return;
    setRefreshing(true);
    await fetchRiesgos(userId);
    setRefreshing(false);
  } ;

  const filtered = riesgos.filter(r => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      String(r.descripcion || '').toLowerCase().includes(q) ||
      String(r.municipio?.nombre || '').toLowerCase().includes(q) ||
      String(r.tipo?.nombre || '').toLowerCase().includes(q)
    );
  });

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
      <View style={{flexDirection:'column',justifyContent:'space-between',alignItems:'flex-end',width:'30%'}} >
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

  return (
    <ScrollView style={globalStyles.container}>
      <Banner/>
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
            <Pressable style={[globalStyles.button, { marginTop: 8 }]} onPress={onSyncNow} disabled={syncing}>
              <Text style={globalStyles.buttonText}>
                {syncing ? 'Sincronizando...' : 'Sincronizar ahora'}
              </Text>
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

        {!loading && !error && (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            scrollEnabled={false}
            refreshing={refreshing}
            onRefresh={onRefresh}
            style={{width:'100%',marginTop:12}}
            ListEmptyComponent={<Text style={{color:'#666',marginTop:12}}>No hay registros.</Text>} />
        )}
      </View>
    </ScrollView>
  );
}