import React, { useState, useEffect } from 'react';
import { ScrollView,View, Text, Image, TextInput, Pressable, ActivityIndicator, ToastAndroid, Platform, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { API_BASE } from '../utils/apiConfig';
import { apiFetch } from '../utils/api';

const { useRouter } = require('expo-router');

export function Login() {
  const router = useRouter();
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(null);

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
    if (!cedula.trim()) {
      if (Platform.OS === 'android') ToastAndroid.show('Ingrese su cédula', ToastAndroid.LONG);
      else Alert.alert('', 'Ingrese su cédula');
      return;
    }

    try {
      setLoading('login');
      const res = await apiFetch(`android/login`, {
        method: 'POST',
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
          const token = data.token;
          try {
            if (user) {
              await AsyncStorage.setItem('user', JSON.stringify(user));
              await AsyncStorage.setItem('user_token', token);
            }
          } catch (e) {
            console.warn('Error guardando usuario en AsyncStorage', e);
          }
          router.push('/home');
        }
        else{ 
          alert('Cédula o Contraseña incorrecta');
          alert(msg);
        }   
      } catch (e) {
        // respuesta no es JSON, mantener msg por defecto
        msg = res.statusText || msg;
        alert(msg);
      }     
    } catch (error) {
      const errMsg = error?.message || 'Error de conexión';
      if (Platform.OS === 'android') ToastAndroid.show(errMsg, ToastAndroid.LONG);
      else Alert.alert('', errMsg);
    } finally {
      setLoading(null);
    }
  }

  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.containerSecondary}>
        <Image source={icon} style={{ width: 120, height: 120 }} />
        <Text style={globalStyles.text}>
          Gestión Automatizada de Riesgo Integral
        </Text>
        <Text style={globalStyles.label}>Cédula</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Ingrese su cédula"
          value={cedula}
          onChangeText={setCedula}
          keyboardType="number-pad"
          autoCapitalize="none"
        />
        <Text style={globalStyles.label}>Contraseña</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Contraseña"
          textContentType="password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        
        {/* Usamos una función JS en onPress en vez de Link */}
        <Pressable
          style={[globalStyles.button, loading === 'login' && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading !== null}
        >
          {loading === 'login' ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={globalStyles.buttonText}>Ingresar</Text>
          )}
        </Pressable>
        <View style={{margin:10}}></View>
        <Link href="/register">
          <Text style={globalStyles.link}>No tienes una cuenta? Regístrate aquí.</Text>
        </Link>
        <View style={{margin:10}}></View>
        <Link href="/recuperar">
          <Text style={globalStyles.link}>¿Olvidaste tu contraseña?</Text>
        </Link>
        <Text style={globalStyles.textSmall}>
          Mis conocimientos para ustedes, yo mermo y ustedes crecen
        </Text>
        <Text style={{ fontSize: 14, margin: 5, fontStyle: 'italic', fontWeight: 'bold' }}>
          Gustavo Acuña 2023
        </Text>
      </View>
    </ScrollView>  
  );
}
