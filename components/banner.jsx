import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, Pressable, ToastAndroid, Platform, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { ScrollView } from 'react-native-web';
const { useRouter } = require('expo-router');

export function Banner() {
  return (
    <View style={globalStyles.banner}>
      <Image source={icon} style={{ width: 50, height: 50, marginHorizontal: 'auto' }} />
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
