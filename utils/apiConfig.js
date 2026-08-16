// utils/apiConfig.js
// Cambia aquí el host para producción o usa la variable de entorno API_HOST
//export const API_HOST = 'http://gari2.test'; // local
export const API_HOST = 'https://gari.myartsonline.com'; // Producción
export const API_BASE = `${API_HOST}/api`;
export const ANDROID_RIESGOS = `${API_BASE}/androidRiesgos`;

export default {
  API_HOST,
  API_BASE,
  ANDROID_RIESGOS,
};