import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, ActivityIndicator, Image, Platform, Modal, StyleSheet, KeyboardAvoidingView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import globalStyles from '../../styles/globalStyles';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MultiFileUploader from '../../components/MultiFileUploader';
import * as Location from 'expo-location';
import { ANDROID_RIESGOS, API_BASE, API_HOST } from '../../utils/apiConfig';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Banner } from '../../components/banner';
import { apiFetch } from '../../utils/api';

export default function Edit() {

    const router = useRouter();
    const params = useLocalSearchParams();
    const id = params.id;
    const [loading, setLoading] = useState(true);
    const [description, setDescription] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [locError, setLocError] = useState(null);
    const [userId, setUserId] = useState(null);
    const [municipioId, setMunicipioId] = useState(null);
    const [tipoId, setTipoId] = useState(1);
    const [images, setImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [actionLoading, setActionLoading] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [viewerIndex, setViewerIndex] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const raw = await AsyncStorage.getItem('user');
                if (!raw) {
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

    useEffect(() => {
        (async () => {
            if (!id) return setLoading(false);
            try {
                const res = await apiFetch(`${ANDROID_RIESGOS}/${id}`);
                const json = await res.json();
                setDescription(json.descripcion || '');
                setLatitude(String(json.latitud || ''));
                setLongitude(String(json.longitud || ''));
                setTipoId(Number(json.tipo_id || json.tipo?.id || 1));
                setExistingImages(json.imagenes || []);
            } catch (e) {
                console.warn('Error cargando riesgo:', e);
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    const getLocation = async () => {
        try {
            setActionLoading('location');
            setLocError('Obteniendo ubicación...');
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLocError('Permiso denegado para ubicación');
                return;
            }
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest, maximumAge: 0, timeout: 15000 });
            setLatitude(String(Number(loc.coords.latitude).toFixed(6)));
            setLongitude(String(Number(loc.coords.longitude).toFixed(6)));
            setLocError(null);
        } catch (e) {
            console.warn('Location error', e);
            setLocError('Error obteniendo ubicación');
        } finally {
            setActionLoading(null);
        }
    };

    const deleteImage = async (imageId) => {  
      
      const confirmado = confirm('¿Estás seguro de que deseas eliminar esta imagen?');
      if (!confirmado) return;

      setActionLoading(`img_${imageId}`);

      try {
          const res = await apiFetch(`${API_BASE}/android/eliminarImagen/${imageId}`, {
              method: 'GET',
              headers: { 'Accept': 'application/json' },
          });
          const json = await res.json().catch(() => null);
          if (res.ok && json?.success) {
              const next = existingImages.filter(img => img.id !== imageId);
              setExistingImages(next);
              if (viewerIndex !== null && viewerIndex >= next.length) {
                  setViewerIndex(next.length > 0 ? next.length - 1 : null);
              }
              alert('Éxito', 'Imagen eliminada correctamente');
          } else {
              const msg = json?.message || 'Error eliminando imagen';
              alert('Error', msg);
          }
      } catch (e) {
          console.warn('Delete image error', e);
          alert('Error', 'No se pudo eliminar la imagen');
      } finally {
          setActionLoading(null);
      }
    };

    const validate = () => {
        const errors = {};
        if (!description.trim()) errors.description = 'La descripción es obligatoria';
        if (!latitude.trim()) errors.latitude = 'La latitud es obligatoria';
        if (!longitude.trim()) errors.longitude = 'La longitud es obligatoria';
        if (!tipoId || tipoId === 1) errors.tipoId = 'Debe seleccionar un tipo de riesgo';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        try {
            setActionLoading('submit');
            const form = new FormData();
            
            // Datos básicos
            form.append('id', String(id));
            form.append('descripcion', description);
            form.append('latitud', latitude);
            form.append('longitud', longitude);
            if (userId) form.append('user_id', String(userId));
            if (municipioId) form.append('municipio_id', String(municipioId));
            form.append('tipo_id', String(tipoId));
            
            // Truco de Laravel para soportar archivos en edición (PUT)
            form.append('_method', 'PUT');

            // Procesar imágenes nuevas
            for (const f of images) {
                const fileToAppend = f.raw || f;
                
                if (Platform.OS === 'web') {
                    // En Web, si es un File de HTML5
                    if (fileToAppend instanceof File) {
                        form.append('imagenes[]', fileToAppend);
                    } else {
                        // Si viene de un picker que da URI en web, convertir a Blob
                        const response = await fetch(f.uri);
                        const blob = await response.blob();
                        form.append('imagenes[]', blob, f.name || 'image.jpg');
                    }
                } else {
                    // En Android/iOS, pasar el objeto de imagen directamente
                    form.append('imagenes[]', {
                        uri: f.uri,
                        type: 'image/jpeg', // O detectar dinámicamente
                        name: f.name || `photo_${Date.now()}.jpg`,
                    });
                }
            }

            const apiUrl = `${ANDROID_RIESGOS}/${id}`;
            
            // IMPORTANTE: Al enviar archivos, usamos POST y dejamos que 
            // _method=PUT haga el trabajo en Laravel.
            const res = await apiFetch(apiUrl, {
                method: 'POST', 
                body: form,
                // apiFetch ya maneja Authorization y Accept: application/json
            });

            const json = await res.json().catch(() => null);

            if (res.ok && json?.success) {
                alert('Éxito', 'Riesgo actualizado correctamente');
                router.replace('/riesgos/buscar');
            } else {
                alert('Error', json?.message || 'No se pudo actualizar');
            }
        } catch (e) {
            console.error('Error en el submit:', e);
            alert('Error', 'Error de conexión al servidor');
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <View style={globalStyles.containerSmall}><ActivityIndicator /></View>;

    return (
      <View style={globalStyles.container}>
        <Banner />
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            <View style={globalStyles.containerSecondary}>
            <Text style={globalStyles.text}>
                Editar Riesgo #{id}
            </Text>
            <Text style={globalStyles.label}>Descripción</Text>
            <TextInput
                style={[globalStyles.input, { height: 100 }]}
                placeholder="Descripción del Riesgo"
                value={description}
                onChangeText={setDescription}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
            />
            {formErrors.description ? <Text style={{ color: 'red', marginBottom: 8 }}>{formErrors.description}</Text> : null}
            <Text style={globalStyles.label}>Latitud</Text>
            <TextInput style={globalStyles.input} placeholder="Latitud" value={latitude} onChangeText={setLatitude} />
            {formErrors.latitude ? <Text style={{ color: 'red', marginBottom: 8 }}>{formErrors.latitude}</Text> : null}

            <Text style={globalStyles.label}>Longitud</Text>
            <TextInput style={globalStyles.input} placeholder="Longitud" value={longitude} onChangeText={setLongitude} />
            {formErrors.longitude ? <Text style={{ color: 'red', marginBottom: 8 }}>{formErrors.longitude}</Text> : null}

            <Pressable
                style={[globalStyles.button, { marginVertical: 10 }, actionLoading === 'location' && { opacity: 0.7 }]}
                onPress={getLocation}
                disabled={actionLoading !== null}
            >
                {actionLoading === 'location' ? (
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
            {formErrors.tipoId ? <Text style={{ color: 'red', marginBottom: 8 }}>{formErrors.tipoId}</Text> : null}          

            <MultiFileUploader showUploadButton={false} useCamera onFilesChange={setImages} />

            <Pressable
                style={[globalStyles.button, actionLoading === 'submit' && { opacity: 0.7 }]}
                onPress={handleSubmit}
                disabled={actionLoading !== null}
            >
                {actionLoading === 'submit' ? (
                    <ActivityIndicator color="white" size="small" />
                ) : (
                    <Text style={globalStyles.buttonText}>Guardar cambios</Text>
                )}
            </Pressable>
            
            {existingImages.length > 0 && (
                <View style={{ marginTop: 20 }}>
                <Text style={globalStyles.label}>Imágenes existentes</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
                    {existingImages.map((img, index) => (
                    <View key={img.id} style={{ marginRight: 10, alignItems: 'center' }}>
                        <Pressable onPress={() => setViewerIndex(index)}>
                        <Image
                            source={{ uri: `${API_HOST}/storage/${img.url}`.trim() }} // Usar objeto con propiedad uri y trim()
                            style={{ width: 80, height: 80, borderRadius: 8 }}
                            resizeMode="cover"
                            />
                        </Pressable>
                        <Pressable
                        style={{ backgroundColor: '#d9534f', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginTop: 5, ...(actionLoading === `img_${img.id}` && { opacity: 0.7 }) }}
                        onPress={() => deleteImage(img.id)}
                        disabled={actionLoading !== null}
                        >
                        {actionLoading === `img_${img.id}` ? (
                            <ActivityIndicator color="white" size="small" />
                        ) : (
                            <Text style={{ color: '#fff', fontSize: 12 }}>Eliminar</Text>
                        )}
                        </Pressable>
                    </View>
                    ))}
                </ScrollView>
                </View>
            )}
            </View>
        </ScrollView>
        </KeyboardAvoidingView>

        {viewerIndex !== null && existingImages[viewerIndex] && (
            <Modal
                visible
                transparent
                animationType="fade"
                onRequestClose={() => setViewerIndex(null)}
            >
                <Pressable style={styles.viewerOverlay} onPress={() => setViewerIndex(null)}>
                    <Pressable style={styles.viewerContent} onPress={() => {}}>
                        <Image
                            source={{ uri: `${API_HOST}/storage/${existingImages[viewerIndex].url}`.trim() }}
                            style={styles.viewerImage}
                            resizeMode="contain"
                        />
                        <Text style={styles.viewerCounter}>
                            {viewerIndex + 1} / {existingImages.length}
                        </Text>
                        <View style={styles.viewerControls}>
                            <Pressable
                                style={[styles.viewerButton, viewerIndex === 0 && styles.viewerButtonDisabled]}
                                onPress={() => setViewerIndex(viewerIndex - 1)}
                                disabled={viewerIndex === 0}
                            >
                                <FontAwesome name="chevron-left" size={20} color="#fff" />
                            </Pressable>
                            <Pressable
                                style={styles.viewerButton}
                                onPress={() => setViewerIndex(null)}
                            >
                                <FontAwesome name="times" size={20} color="#fff" />
                            </Pressable>
                            <Pressable
                                style={[styles.viewerButton, viewerIndex === existingImages.length - 1 && styles.viewerButtonDisabled]}
                                onPress={() => setViewerIndex(viewerIndex + 1)}
                                disabled={viewerIndex === existingImages.length - 1}
                            >
                                <FontAwesome name="chevron-right" size={20} color="#fff" />
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        )}
    </View>
    );
}

const styles = StyleSheet.create({
    viewerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
    viewerContent: { width: '100%', alignItems: 'center' },
    viewerImage: { width: 360, height: 360 },
    viewerCounter: { color: '#fff', marginTop: 10, fontSize: 14 },
    viewerControls: { flexDirection: 'row', marginTop: 15 },
    viewerButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginHorizontal: 12 },
    viewerButtonDisabled: { opacity: 0.3 },
});