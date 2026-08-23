import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export async function pickProfileImage() {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    return { cancelled: true, error: 'Se necesita permiso para acceder a la galería' };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });

  if (result.canceled || !result.assets?.length) {
    return { cancelled: true };
  }

  return { cancelled: false, asset: result.assets[0] };
}

export async function appendFotoPerfil(form, asset) {
  if (!asset) return;

  if (Platform.OS === 'web') {
    if (asset.file instanceof File) {
      form.append('foto_perfil', asset.file);
    } else {
      const res = await fetch(asset.uri);
      const blob = await res.blob();
      form.append('foto_perfil', blob, asset.fileName || 'foto_perfil.jpg');
    }
  } else {
    form.append('foto_perfil', {
      uri: asset.uri,
      type: asset.mimeType || 'image/jpeg',
      name: asset.fileName || `perfil_${Date.now()}.jpg`,
    });
  }
}
