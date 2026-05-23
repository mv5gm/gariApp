// utils/apiConfig.js
// Cambia aquí el host para producción o usa la variable de entorno API_HOST
//export const API_HOST = 'http://gari2.test'; // Para producción, cambia a 'https://tu-dominio.com'
export const API_HOST = 'https://gari.myartsonline.com'; // Para producción, cambia a 'https://tu-dominio.com'
export const API_BASE = `${API_HOST}/api`;
export const ANDROID_RIESGOS = `${API_BASE}/androidRiesgos`;

export default {
  API_HOST,
  API_BASE,
  ANDROID_RIESGOS,
};