import React, { useEffect,useState } from 'react';
import { ScrollView,View, Text, TextInput, Pressable, ActivityIndicator } from "react-native";
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../../styles/globalStyles';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MultiFileUploader from '../../components/MultiFileUploader';
import * as Location from 'expo-location';
import { Banner } from '../../components/banner';
import { ANDROID_RIESGOS } from '../../utils/apiConfig';
import { apiFetch } from '../../utils/api';
import { enqueueRiesgo } from '../../utils/riesgoQueue';
import { buildRiesgoFormData, persistImagenesOffline } from '../../utils/riesgoForm';
import { isConnected } from '../../utils/syncRiesgos';

const { useRouter } = require('expo-router');
export default function Registrar() {
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locError, setLocError] = useState(null);
  const [userId, setUserId] = useState(null);
  const [municipioId, setMunicipioId] = useState(null);
  const [tipoId, setTipoId] = useState(1);
  const [images, setImages] = useState([]);
  useEffect(() => {

  }, [images]);
  const [loading, setLoading] = useState(null);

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
          setUserId(user.id ?? user.user_id ?? null);
          setMunicipioId(user.municipio_id ?? user.municipioId ?? null);
        } catch (e) {
          console.warn('Error leyendo usuario:', e);
          router.replace('/');
        }
      })();
    });

  const getLocation = async () => {
    try {
      setLoading('location');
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
    } finally {
      setLoading(null);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading('submit');

      const payload = {
        id: `pend_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        descripcion: description,
        latitud: latitude,
        longitud: longitude,
        user_id: userId || null,
        municipio_id: municipioId || null,
        tipo_id: tipoId,
        imagenes: images.map((f) => ({
          uri: f.uri || (f.raw ? f.raw.uri : null),
          name: f.name,
          mimeType: f.mimeType || f.type,
        })),
        creadoEn: new Date().toISOString(),
        intentos: 0,
      };

      const online = await isConnected();

      if (online) {
        try {
          const form = buildRiesgoFormData(payload);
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

          if (json?.success === true) {
            alert('Éxito', json.message);
            router.replace('/riesgos/buscar');
          } else {
            const msg = json?.message || 'Error desconocido';
            alert('Error', msg);
          }
          return;
        } catch (e) {
          console.warn('Envío falló, guardando offline:', e);
        }
      }

      const persistentImages = await persistImagenesOffline(payload.imagenes);
      await enqueueRiesgo({ ...payload, imagenes: persistentImages });
      alert(
        'Guardado sin conexión',
        'El riesgo se guardó en tu dispositivo y se subirá automáticamente cuando tengas internet.'
      );
    } catch (e) {
      console.warn('Submit error', e);
      alert('Error', 'No se pudo enviar el formulario');
    } finally {
      setLoading(null);
    }
  };

  return (
    <View style={globalStyles.container}>
      <Banner/>
      <ScrollView >
        <View style={globalStyles.containerSecondary} >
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

          <Pressable
            style={[globalStyles.button, loading === 'location' && { opacity: 0.7 }]}
            onPress={getLocation}
            disabled={loading !== null}
          >
            {loading === 'location' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <FontAwesome name="map-marker" size={24} color="white" />
                <Text style={globalStyles.buttonText}>Obtener ubicación</Text>
              </>
            )}
          </Pressable>
          {locError ? <Text style={{ color: 'red', marginBottom: 8 }}>{locError}</Text> : null}

          <Text style={globalStyles.label}>Tipo de Riesgo</Text>
          <View style={globalStyles.select}>
            <Picker selectedValue={tipoId} onValueChange={(v) => setTipoId(v)} style={{ padding: 10 }}>
              <Picker.Item label="── ORIGEN NATURAL ──" value="" enabled={false} />
              
              <Picker.Item label="Inundacion" value={4} />
              <Picker.Item label="Deslave" value={5} />
              <Picker.Item label="Incendio forestal" value={6} />
              
              <Picker.Item label="── ORIGEN ANTRÓPICO ──" value="" enabled={false} />
              
              <Picker.Item label="Tendidio electrico" value={7} />
              <Picker.Item label="Falla vial" value={8} />
              <Picker.Item label="Estructural" value={9} />
              <Picker.Item label="Incendio" value={10} />
              <Picker.Item label="Vertedero" value={11} />
              <Picker.Item label="Obstruccion de drenaje" value={12} />
            </Picker>
          </View>

          <MultiFileUploader showUploadButton={false} onFilesChange={setImages} />

          {/* Usamos una función JS en onPress en vez de Link */}
          <Pressable
            style={[globalStyles.button, loading === 'submit' && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading !== null}
          >
            {loading === 'submit' ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={globalStyles.buttonText}>Registrar</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}