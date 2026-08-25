import React, { useState, useEffect } from 'react';
import { View, Text, Image, Pressable } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import iconUser from '../assets/icono-user-vacio.png';
import globalStyles, { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { API_HOST } from '../utils/apiConfig';
const { useRouter } = require('expo-router');

export function Banner({ fotoPerfil: fotoProp }) {
  const router = useRouter();
  const [fotoStorage, setFotoStorage] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);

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
    <View style={[globalStyles.banner, { position: 'relative',zIndex: 1000 }]}>
      <Image source={icon} style={{ width: 50, height: 50, marginHorizontal: 10 }} />
      <Link href='/home' style={globalStyles.itemMenu}>  
        <FontAwesome name="home" size={20} />
        <Text> Hogar</Text>
      </Link>
      <Link href='/riesgos/buscar' style={globalStyles.itemMenu}>  
        <FontAwesome name="warning" size={20} />
        <Text>  Riesgos</Text>
      </Link>
      <View style={{ marginLeft: 'auto' }}>
        <Pressable
          onPress={() => setMenuVisible((visible) => !visible)}
          accessibilityRole="button"
          accessibilityLabel="Abrir menú de usuario"
        >
          {fotoPerfil ? (
            <Image
              source={{ uri: `${API_HOST}/storage/${fotoPerfil}` }}
              style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: colors.primary }}
              resizeMode="cover"
            />
          ) : (
            <Image source={iconUser} style={{ width: 50, height: 50 }} />
          )}
        </Pressable>
      </View>

      {menuVisible && (
        <View style={globalStyles.menuDropdown}>
          <Pressable
            onPress={() => { setMenuVisible(false); router.push('/perfil'); }}
            style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}
          >
            <Text style={{ color: colors.primary }}>
              <FontAwesome name="user" size={20} style={{ marginRight: 8 }}/>
                  Perfil
            </Text>
          </Pressable>
          <Pressable
            onPress={() => { setMenuVisible(false); router.push('/cerrar'); }}
            style={{ padding: 12 }}
          >
            <Text style={{ color: colors.primary }}>
              <FontAwesome name="close" size={20} style={{ marginRight: 8 }} />
                  Cerrar
            </Text>
          </Pressable>
        </View>
      )}    

    </View>
  );
}
