import React, { useState, useEffect } from 'react';
import { View, Text, Image, TextInput, Pressable, ToastAndroid, Platform, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
const { useRouter } = require('expo-router');

export default function Login() {
  const router = useRouter();
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (raw) {
          // ya hay sesión, ir a home
          router.replace('/home');
        }
      } catch (e) {
        console.warn('Error comprobando sesión en login:', e);
      }
    })();
  }, []);

  async function handleLogin() {
    try {
      setLoading(true);
      const res = await fetch('http://gari2.test/api/android/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cedula: cedula.trim(), password }),
      });
      let data = null;
      let msg = 'Respuesta recibida';
      let estado = '';
      try {
        data = await res.json();
        msg = data?.message || msg;
        estado = data.success;
        if (estado) {
          const user = Array.isArray(data.data) ? data.data[0] : data.data;
          try {
            if (user) {
              await AsyncStorage.setItem('user', JSON.stringify(user));
              
            }
          } catch (e) {
            console.warn('Error guardando usuario en AsyncStorage', e);
          }
          router.push('/home');
        }
        else{ 
          alert('Usuario o Contraseña incorrecta');
        }   
      } catch (e) {
        // respuesta no es JSON, mantener msg por defecto
        msg = res.statusText || msg;
        Alert.alert('', msg);
      }     
    } catch (error) {
      const errMsg = error?.message || 'Error de conexión';
      if (Platform.OS === 'android') ToastAndroid.show(errMsg, ToastAndroid.LONG);
      else Alert.alert('', errMsg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={globalStyles.containerSmall}>
      <Link href="/">
        <Pressable style={globalStyles.button}>
          <Text style={globalStyles.buttonText}>Volver</Text>
        </Pressable>  
      </Link>
    </View>
  );
}
