import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, Pressable, ToastAndroid, Platform, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { ScrollView } from 'react-native-web';
import { API_HOST } from '../utils/apiConfig';
const { useRouter } = require('expo-router');

export function Banner({ fotoPerfil: fotoProp }) {
  const [fotoStorage, setFotoStorage] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) return;
        const user = JSON.parse(raw);
        setFotoStorage(user.foto_perfil || null);
      } catch (e) {
        console.warn('Error leyendo foto de perfil:', e);
      }
    })();
  }, []);

  const fotoPerfil = fotoProp !== undefined ? fotoProp : fotoStorage;

  return (
    <View style={globalStyles.banner}>
      {fotoPerfil ? (
        <Image
          source={{ uri: `${API_HOST}/storage/${fotoPerfil}` }}
          style={{ width: 50, height: 50, borderRadius: 25, marginHorizontal: 'auto', borderWidth: 2, borderColor: 'white' }}
          resizeMode="cover"
        />
      ) : (
        <Image source={icon} style={{ width: 50, height: 50, marginHorizontal: 'auto' }} />
      )}
      <Link href='/riesgos/buscar' style={globalStyles.itemMenu}>  
        <FontAwesome name="warning" size={24} />
        <Text> Riesgos</Text>
      </Link>
      <Link href='/perfil' style={globalStyles.itemMenu}>  
        <FontAwesome name="user" size={24} />
        <Text > Perfil</Text>
      </Link>
      <Link href='/cerrar' style={globalStyles.itemMenu}>
        <FontAwesome name="sign-out" size={24} />
        <Text > Cerrar</Text>
      </Link>
    </View>
  );
}
