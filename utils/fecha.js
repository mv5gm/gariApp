// Utilidades para el campo de fecha de nacimiento (formato DD/MM/AAAA).

/**
 * Formatea los dígitos escritos por el usuario como DD/MM/AAAA.
 */
export function formatFechaInput(value) {
  const digitos = String(value || '').replace(/\D/g, '').slice(0, 8);
  let resultado = digitos.slice(0, 2);

  if (digitos.length > 2) {
    resultado += `/${digitos.slice(2, 4)}`;
  }
  if (digitos.length > 4) {
    resultado += `/${digitos.slice(4, 8)}`;
  }

  return resultado;
}

/**
 * Convierte DD/MM/AAAA a YYYY-MM-DD (formato que espera el backend).
 * Devuelve null si la fecha no existe o no es anterior a hoy.
 */
export function fechaToISO(value) {
  const coincidencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value || '').trim());
  if (!coincidencia) return null;

  const dia = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const anio = Number(coincidencia[3]);

  if (anio < 1900) return null;

  const fecha = new Date(anio, mes - 1, dia);
  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null;
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  if (fecha >= hoy) return null;

  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}
