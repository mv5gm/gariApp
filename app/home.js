import React, { useEffect, useState } from 'react';
import { ScrollView,View, Text, Image, TextInput, Pressable } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Banner } from '../components/banner';

const { useRouter } = require('expo-router');

export default function Home() {
  const [userName, setUserName] = useState(null);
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
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
        router.replace('/');
      }
    })();
  }, []);

  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.containerSmall}>
        <Banner />
        <Text style={globalStyles.text}>
          {userName ? `Bienvenido ${userName}` : 'Menu Principal'}
        </Text>        
      </View>
    </ScrollView>
  );
}