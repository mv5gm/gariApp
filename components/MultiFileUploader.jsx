import React, { useState } from 'react';
import { View, Text, Button, FlatList, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function MultiFileUploader({ uploadUrl, onUploadComplete, onFilesChange, showUploadButton = true, useCamera = false }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [rejected, setRejected] = useState([]);

  const pickFiles = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: true });
      console.log('DocumentPicker result:', res);
      // Normalize results: expo may return different shapes (assets, output, single result)
      let picked = [];
      if (!res) return;
      if (Array.isArray(res)) picked = res;
      else if (res.assets && Array.isArray(res.assets)) picked = res.assets;
      else if (res.output && Array.isArray(res.output)) picked = res.output;
      else if (res.type === 'success') picked = [res];

      // Filter only images by mime type or extension
      const allowedExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif'];
      const isImage = (f) => {
        if (!f) return false;
        const mt = (f.mimeType || f.type || '').toString();
        if (mt && mt.startsWith('image/')) return true;
        const name = (f.name || '').toLowerCase();
        return allowedExt.some(ext => name.endsWith(ext));
      };

      // Normalize picked entries to {uri,name,size,mimeType}
      const normalized = picked.map(f => {
        if (!f) return null;
        const uri = f.uri || f.fileUri || f.uriPath || f.webPath || f.uri;
        const name = f.name || f.fileName || f.filename || f.title || 'unknown';
        const size = f.size || f.fileSize || 0;
        const mimeType = f.mimeType || f.type || f.mime || 'application/octet-stream';
        return { uri, name, size, mimeType };
      }).filter(Boolean);

      // Remove duplicates by uri
      const uris = new Set(files.map(f => f.uri));
      const newPicked = normalized.filter(f => f && f.uri && !uris.has(f.uri));
      const valid = [];
      const invalid = [];
      newPicked.forEach(entry => {
        // keep original raw object for web/native File handling
        entry.raw = entry.raw || entry;
        if (isImage(entry)) valid.push(entry); else invalid.push(entry);
      });
      console.log('Picked files:', picked);
      console.log('Valid:', valid, 'Invalid:', invalid);
      if (invalid.length) setRejected(prev => [...prev, ...invalid]);
      if (valid.length) setFiles(prev => {
        const next = [...prev, ...valid];
        if (typeof onFilesChange === 'function') {
          console.log('Calling onFilesChange with', next);
          onFilesChange(next);
        }
        return next;
      });
    } catch (e) {
      console.warn('DocumentPicker error', e);
    }
  };

  const takePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        console.warn('Permiso de cámara denegado');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: false,
      });
      if (res.canceled || !res.assets || res.assets.length === 0) return;
      const asset = res.assets[0];
      const name = asset.fileName || asset.uri.split('/').pop() || `foto_${Date.now()}.jpg`;
      const entry = {
        uri: asset.uri,
        name,
        size: asset.fileSize || 0,
        mimeType: asset.mimeType || 'image/jpeg',
      };
      entry.raw = entry;
      const uris = new Set(files.map(f => f.uri));
      if (uris.has(entry.uri)) return;
      setFiles(prev => {
        const next = [...prev, entry];
        if (typeof onFilesChange === 'function') {
          onFilesChange(next);
        }
        return next;
      });
    } catch (e) {
      console.warn('Camera error', e);
    }
  };

  const removeFile = (uri) => setFiles(prev => prev.filter(f => f.uri !== uri));

  // notify parent when files change due to removal
  const removeFileAndNotify = (uri) => setFiles(prev => {
    const next = prev.filter(f => f.uri !== uri);
    if (typeof onFilesChange === 'function') onFilesChange(next);
    return next;
  });

  const uploadFiles = async () => {
    if (!uploadUrl) {
      console.warn('uploadUrl prop not provided');
      return;
    }
    if (files.length === 0) return;
    setUploading(true);
    try {
      const form = new FormData();
      files.forEach((f, i) => {
        // In Expo, uri is usually file:// or content:// — leave as-is
        form.append('files', {
          uri: f.uri,
          name: f.name || `file-${i}`,
          type: f.mimeType || 'application/octet-stream',
        });
      });

      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
        body: form,
      });
      const json = await res.json().catch(() => null);
      setUploading(false);
      if (onUploadComplete) onUploadComplete({ ok: res.ok, status: res.status, body: json });
    } catch (e) {
      setUploading(false);
      console.warn('Upload error', e);
      if (onUploadComplete) onUploadComplete({ ok: false, error: e });
    }
  };

  return (
    <View style={styles.container}>
      {useCamera && (
        <Pressable style={styles.cameraButton} onPress={takePhoto}>
          <FontAwesome name="camera" size={20} color="#fff" />
          <Text style={styles.cameraText}>Tomar foto</Text>
        </Pressable>
      )}
      <Button title="Seleccionar archivos" onPress={pickFiles} />
      <FlatList
        data={files}
        scrollEnabled={false}
        keyExtractor={(item) => item.uri}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.meta}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.size}>{item.size ? `${item.size} bytes` : ''}</Text>
            </View>
            <TouchableOpacity onPress={() => removeFileAndNotify(item.uri)} style={styles.remove}>
              <Text style={{ color: '#fff' }}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        )}
        style={{ width: '100%', marginTop: 10 }}
      />

      {showUploadButton ? (
        <Button title={uploading ? 'Subiendo...' : 'Subir archivos'} onPress={uploadFiles} disabled={uploading || files.length === 0} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', padding: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee' },
  meta: { flex: 1 },
  name: { fontSize: 14, fontWeight: '500' },
  size: { fontSize: 12, color: '#666' },
  remove: { backgroundColor: '#d9534f', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4 },
  cameraButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#007AFF', paddingVertical: 12, borderRadius: 6, marginBottom: 10 },
  cameraText: { color: '#fff', fontSize: 16, marginLeft: 8 },
});
