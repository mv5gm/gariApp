import React, { useEffect,useState } from 'react';
import { ScrollView,View, Text, Image, TextInput, Pressable,Platform, Alert, ActivityIndicator } from "react-native";
import { Picker } from '@react-native-picker/picker';
import icon from '../../assets/icon.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../../styles/globalStyles';
import { colors } from '../../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MultiFileUploader from '../../components/MultiFileUploader';
import * as Location from 'expo-location';
import { Banner } from '../../components/banner';
import { ANDROID_RIESGOS } from '../../utils/apiConfig';
import { apiFetch } from '../../utils/api';

const { useRouter } = require('expo-router');
export default function Registrar() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locError, setLocError] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userId, setUserId] = useState(null);
  const [municipioId, setMunicipioId] = useState(null);
  const [tipoId, setTipoId] = useState(1);
  const [images, setImages] = useState([]);
  useEffect(() => {

  }, [images]);
  const [submitting, setSubmitting] = useState(false);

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
          setUserId(user.id ?? user.user_id ?? null);
          setMunicipioId(user.municipio_id ?? user.municipioId ?? null);
        } catch (e) {
          console.warn('Error leyendo usuario:', e);
          router.replace('/');
        }
      })();
    }, []);

  const getLocation = async () => {
    try {
      setLocError('Obteniendo ubicación...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocError('Permiso denegado para ubicación');
        return;
      }
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Highest,
            maximumAge: 0,
            timeout: 15000,
          });
          const lat = Number(loc.coords.latitude);
          const lon = Number(loc.coords.longitude);
          setLatitude(String(lat.toFixed(6)));
          setLongitude(String(lon.toFixed(6)));
      setLocError(null);
    } catch (e) {
      console.warn('Location error', e);
      setLocError('Error obteniendo ubicación');
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const form = new FormData();
      form.append('descripcion', description);
      form.append('latitud', latitude);
      form.append('longitud', longitude);
      // campos ocultos: user_id y municipio_id
      if (userId) form.append('user_id', String(userId));
      if (municipioId) form.append('municipio_id', String(municipioId));
      // tipo de riesgo
      form.append('tipo_id', String(tipoId));

      // append images as 'imagenes[]' (Laravel commonly receives arrays this way)
      // Ensure files are actual File/Blob objects on web/native before appending
      const appendPromises = images.map(async (f, i) => {
        const uri = f.uri || (f.raw ? f.raw.uri : null);
        if (!uri) return;

        // En React Native, para que Laravel detecte 'hasFile', 
        // el objeto debe tener uri, type y name.
        const fileType = uri.substring(uri.lastIndexOf(".") + 1);
        const extension = fileType.toLowerCase() === 'jpg' ? 'jpeg' : fileType;

        form.append('imagenes[]', {
          uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
          type: `image/${extension}`,
          name: `foto_${i}_${Date.now()}.${fileType}`,
        });
      });

      await Promise.all(appendPromises);
      
      const res = await apiFetch(ANDROID_RIESGOS, {
        method: 'POST',
        body: form,
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        const msg = json?.message || `Error ${res.status}`;
        alert('Error', msg);
        return;
      }
      
      if(json?.success === true){
          alert('Éxito', json.message);
          router.replace('/riesgos/buscar');
      }
      else{
          const msg = json?.message || 'Error desconocido';
          alert('Error', msg);
      }     
      
    } catch (e) {
      console.warn('Submit error', e);
      alert('Error', 'No se pudo enviar el formulario');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={globalStyles.container}>
      <Banner/>
      <View style={globalStyles.containerSecondary}>
        <Text style={globalStyles.text}>Registrar Riesgo</Text>
        <Text style={globalStyles.label}>Descripcion</Text>
        <TextInput
          style={[globalStyles.input, { height: 100 }]}
          placeholder="Descripción del Riesgo"
          textContentType="none"
          keyboardType="default"
          autoCapitalize="none"
          value={description}
          onChangeText={setDescription}
          multiline={true}
          numberOfLines={4}
          textAlignVertical="top"
        />
        <Text style={globalStyles.label}>Latitud</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Latitud"
          textContentType="none"
          keyboardType="default"
          autoCapitalize="none"
          value={latitude}
          onChangeText={setLatitude}
        />
        <Text style={globalStyles.label}>Longitud</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Longitud"
          textContentType="none"
          keyboardType="default"
          autoCapitalize="none"
          value={longitude}
          onChangeText={setLongitude}
        />

        <Pressable style={[globalStyles.button, { marginVertical: 10 }]} onPress={getLocation}>
          <FontAwesome name="map-marker" size={24} color="white" />
          <Text style={globalStyles.buttonText}>Obtener ubicación</Text>
        </Pressable>
        {locError ? <Text style={{ color: 'red', marginBottom: 8 }}>{locError}</Text> : null}

        <Text style={globalStyles.label}>Tipo de Riesgo</Text>
        <View style={globalStyles.select}>
          <Picker selectedValue={tipoId} onValueChange={(v) => setTipoId(v)} style={{ padding: 10 }}>
            <Picker.Item label="Natural" value={1} />
            <Picker.Item label="Antropico" value={2} />
          </Picker>
        </View>

        <MultiFileUploader showUploadButton={false} onFilesChange={setImages} />

        {/* Usamos una función JS en onPress en vez de Link */}
        <Pressable style={globalStyles.button} onPress={handleSubmit} disabled={submitting}>
          <Text style={globalStyles.buttonText}>{submitting ? 'Enviando...' : 'Registrar'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}