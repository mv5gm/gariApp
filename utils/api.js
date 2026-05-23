import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from './apiConfig';

export const apiFetch = async (endpoint, options = {}) => {
  const token = await AsyncStorage.getItem('user_token');
  // 1. Determinar la URL final
  // Si el endpoint ya empieza con http, lo usamos directo. Si no, concatenamos.
  const url = endpoint.startsWith('http') 
    ? endpoint 
    : `${API_BASE}/${endpoint}`;
  // 2. Configurar Headers
  const headers = {
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };
  // 3. No sobreescribir Content-Type si es FormData (para imágenes)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(url, {
    ...options,
    headers,
  });
  return response;
};