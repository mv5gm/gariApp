import { View, Text, TextInput, Pressable, ScrollView, ToastAndroid, Platform, Alert, ActivityIndicator, Image } from "react-native";
// eslint-disable-next-line import/no-duplicates
import globalStyles from '../styles/globalStyles';
// eslint-disable-next-line import/no-duplicates
import { colors } from '../styles/globalStyles';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Banner } from '../components/banner';
import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../utils/api';
import { API_HOST } from '../utils/apiConfig';
import { pickProfileImage, takeProfileImage, appendFotoPerfil } from '../utils/fotoPerfil';

export default function Perfil() {
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(null);
  const [fotoPerfil, setFotoPerfil] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (!raw) return;
        const user = JSON.parse(raw);
        setUserEmail(user.email || '');
        setUserName(user.name || user.nombre || '');
        setFotoPerfil(user.foto_perfil || null);
      } catch (e) {
        console.warn('Error leyendo usuario:', e);
      }
    })();
  }, []);

  const showAlert = (title, message) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(`${title}: ${message}`, ToastAndroid.LONG);
    } else {
      Alert.alert(title, message);
    }
  };

  async function cambiarFoto(origen = 'galeria') {
    const { cancelled, asset, error } =
      origen === 'camara' ? await takeProfileImage() : await pickProfileImage();

    if (cancelled) {
      if (error) showAlert('Error', error);
      return;
    }

    const accion = origen === 'camara' ? 'foto-camara' : 'foto-galeria';

    try {
      setLoading(accion);

      const form = new FormData();
      await appendFotoPerfil(form, asset);

      const res = await apiFetch('android/updatePerfil', {
        method: 'POST',
        body: form,
      });

      const data = await res.json();

      if (data?.success) {
        const nuevaFoto = data.data?.foto_perfil || null;
        setFotoPerfil(nuevaFoto);

        const raw = await AsyncStorage.getItem('user');
        if (raw) {
          const user = JSON.parse(raw);
          user.foto_perfil = nuevaFoto;
          await AsyncStorage.setItem('user', JSON.stringify(user));
        }

        showAlert('Éxito', data.message || 'Foto de perfil actualizada');
      } else {
        showAlert('Error', data?.message || 'Error al subir la foto');
      }
    } catch (error) {
      console.warn('Error subiendo foto:', error);
      showAlert('Error', error?.message || 'Error de conexión al servidor');
    } finally {
      setLoading(null);
    }
  }

  async function updatePerfil(payload, section) {
    try {
      setLoading(section);

      if (section === 'email' && !payload.email.trim()) {
        showAlert('Error', 'El correo es requerido');
        return;
      }

      if (section === 'name' && !payload.name.trim()) {
        showAlert('Error', 'El nombre es requerido');
        return;
      }

      if (section === 'password' && (!payload.current_password || !payload.new_password)) {
        showAlert('Error', 'Complete la contraseña actual y la nueva');
        return;
      }

      if (section === 'password' && payload.new_password.length < 6) {
        showAlert('Error', 'La contraseña debe tener al menos 6 caracteres');
        return;
      }

      const res = await apiFetch('android/updatePerfil', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data?.success) {
        const raw = await AsyncStorage.getItem('user');
        if (raw) {
          const user = JSON.parse(raw);
          const updated = { ...user };
          if (payload.name !== undefined) updated.name = payload.name.trim();
          if (payload.email !== undefined) updated.email = payload.email.trim().toLowerCase();
          await AsyncStorage.setItem('user', JSON.stringify(updated));
        }

        if (payload.name !== undefined) setUserName(payload.name.trim());
        if (payload.email !== undefined) setUserEmail(payload.email.trim().toLowerCase());
        if (section === 'password') {
          setCurrentPassword('');
          setNewPassword('');
        }

        showAlert('Éxito', data.message || 'Perfil actualizado correctamente');
      } else {
        showAlert('Error', data?.message || 'Error al actualizar el perfil');
      }
    } catch (error) {
      console.warn('Error actualizando perfil:', error);
      showAlert('Error', error?.message || 'Error de conexión al servidor');
    } finally {
      setLoading(null);
    }
  }

  return (
    <View style={globalStyles.container}>
      <Banner fotoPerfil={fotoPerfil}/>  
      <ScrollView >
        <View style={globalStyles.containerSecondary}>
          <Text style={globalStyles.title}>
            <FontAwesome name="user-circle-o" size={50} color={colors.gray} style={{margin:5}} />
            Editar Perfil
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 15 }}>
            <View style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: colors.gray,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              borderWidth: 2,
              borderColor: colors.primary,
            }}>
              {fotoPerfil ? (
                <Image
                  source={{ uri: `${API_HOST}/storage/${fotoPerfil}` }}
                  style={{ width: 116, height: 116 }}
                  resizeMode="cover"
                />
              ) : (
                <FontAwesome name="user" size={60} color="white" />
              )}
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, width: '100%' }}>
              <Pressable
                style={[globalStyles.button, { flex: 1, marginVertical: 0 }, loading === 'foto-camara' && { opacity: 0.7 }]}
                onPress={() => cambiarFoto('camara')}
                disabled={loading !== null}
              >
                {loading === 'foto-camara' ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <FontAwesome name="camera" size={16} color="white" />
                    <Text style={globalStyles.buttonText}>Tomar Foto</Text>
                  </View>
                )}
              </Pressable>
              <Pressable
                style={[globalStyles.button, { flex: 1, marginVertical: 0 }, loading === 'foto-galeria' && { opacity: 0.7 }]}
                onPress={() => cambiarFoto('galeria')}
                disabled={loading !== null}
              >
                {loading === 'foto-galeria' ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <FontAwesome name="image" size={16} color="white" />
                    <Text style={globalStyles.buttonText}>Galería</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          <View style={globalStyles.hr}/>

          <Text style={globalStyles.label}>Cambiar Correo</Text>  
          <TextInput
            style={globalStyles.input}
            placeholder="Correo"
            textContentType="emailAddress"
            keyboardType="email-address"
            autoCapitalize="none"
            value={userEmail}
            onChangeText={setUserEmail}
          />
          <Pressable
            style={[globalStyles.button, loading === 'email' && { opacity: 0.7 }]}
            onPress={() => updatePerfil({ email: userEmail }, 'email')}
            disabled={loading !== null}
          >
            {loading === 'email' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={globalStyles.buttonText}>Cambiar</Text>
            )}
          </Pressable>          
          
          <View style={globalStyles.hr}/>
          
          <Text style={globalStyles.label}>Cambiar Usuario</Text>
            <TextInput
            style={globalStyles.input}
            placeholder="Usuario"
            value={userName}
            onChangeText={setUserName}
            />
          <Pressable
            style={[globalStyles.button, loading === 'name' && { opacity: 0.7 }]}
            onPress={() => updatePerfil({ name: userName }, 'name')}
            disabled={loading !== null}
          >
            {loading === 'name' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={globalStyles.buttonText}>Cambiar</Text>
            )}
          </Pressable>
          
          <View style={globalStyles.hr}/>

          <Text style={globalStyles.label}>Contraseña actual</Text>
            <TextInput
            style={globalStyles.input}
            placeholder="Contraseña Actual"
            textContentType="password"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}/>
          <Text style={globalStyles.label}>Contraseña nueva</Text>
            <TextInput
            style={globalStyles.input}
            placeholder="Nueva Contraseña"
            textContentType="password"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}/>
          <Pressable
            style={[globalStyles.button, loading === 'password' && { opacity: 0.7 }]}
            onPress={() => updatePerfil({ current_password: currentPassword, new_password: newPassword }, 'password')}
            disabled={loading !== null}
          >
            {loading === 'password' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={globalStyles.buttonText}>Cambiar</Text>
            )}
          </Pressable>
        </View> 
      </ScrollView>
    </View>
    
  );
}