import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

const PENDIENTES_DIR = 'pendientes';

const ensureDir = async () => {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) return null;
  const dir = FileSystem.documentDirectory + PENDIENTES_DIR;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
};

const uniqueFileName = (name, index) => {
  const base = (name || `foto_${Date.now()}`).replace(/[^\w.\-]+/g, '_');
  return `pendiente_${Date.now()}_${index}_${base}`;
};

export const persistImagenesOffline = async (imagenes = []) => {
  if (Platform.OS === 'web') return imagenes;
  try {
    const dir = await ensureDir();
    if (!dir) return imagenes;
    const result = [];
    for (let i = 0; i < imagenes.length; i++) {
      const f = imagenes[i];
      if (!f || !f.uri) {
        result.push(f);
        continue;
      }
      try {
        const dest = `${dir}${uniqueFileName(f.name, i)}`;
        await FileSystem.copyAsync({ from: f.uri, to: dest });
        result.push({ ...f, uri: dest });
      } catch (e) {
        console.warn('No se pudo copiar imagen para offline:', e);
        result.push(f);
      }
    }
    return result;
  } catch (e) {
    console.warn('Error persistiendo imágenes:', e);
    return imagenes;
  }
};

export const buildRiesgoFormData = (payload = {}) => {
  const form = new FormData();
  if (payload.descripcion) form.append('descripcion', payload.descripcion);
  form.append('latitud', payload.latitud || '');
  form.append('longitud', payload.longitud || '');
  if (payload.user_id) form.append('user_id', String(payload.user_id));
  if (payload.municipio_id) form.append('municipio_id', String(payload.municipio_id));
  form.append('tipo_id', String(payload.tipo_id ?? 1));

  (payload.imagenes || []).forEach((f, i) => {
    const uri = f.uri || (f.raw ? f.raw.uri : null);
    if (!uri) return;

    const fileType = uri.substring(uri.lastIndexOf('.') + 1);
    const extension = fileType.toLowerCase() === 'jpg' ? 'jpeg' : fileType;

    form.append('imagenes[]', {
      uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
      type: f.type || f.mimeType || `image/${extension}`,
      name: f.name || `foto_${i}_${Date.now()}.${fileType}`,
    });
  });

  return form;
};
