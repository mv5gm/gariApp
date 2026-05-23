import React, { useEffect, useState } from "react";
import { ScrollView,View, Text, Image, TextInput, Pressable, FlatList, ActivityIndicator } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../../assets/icon.png';
import globalStyles from '../../styles/globalStyles';
import { colors } from '../../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Banner } from '../../components/banner';
import { ANDROID_RIESGOS } from '../../utils/apiConfig';
import { apiFetch } from '../../utils/api';

const { useRouter } = require('expo-router');
export default function Buscar() {
  const router = useRouter();
  const [riesgos, setRiesgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [userName, setUserName] = useState(null);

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
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
        router.replace('/');
      }
    })();
  }, []);

  const fetchRiesgos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`${ANDROID_RIESGOS}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRiesgos(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRiesgos(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRiesgos();
    setRefreshing(false);
  };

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
          <Text style={{fontWeight:'700'}}>{item.tipo?.nombre || '—'} — {item.municipio?.nombre || '—'}</Text>
          <Text style={{color:'#666',fontSize:12}}>{item.fecha}</Text>
        </View>
        <View style={{width:'100%'}}>
          <Text style={{marginTop:6,width:'100%'}}>{item.descripcion}</Text>
        </View>
      </View>
      <View style={{flexDirection:'row',marginTop:8,justifyContent:'flex-end',width:'30%'}}>
        <Pressable onPress={() => router.push(`/riesgos/${item.id}`)} style={globalStyles.botonList}>
          <FontAwesome name="pencil" size={20} color="white" />
        </Pressable>
        <Pressable onPress={() => router.push(`/riesgos/eliminar?id=${item.id}`)} style={[globalStyles.botonList,{ backgroundColor:'red' }]}>
          <FontAwesome name="trash" size={20} color="white" />
        </Pressable>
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