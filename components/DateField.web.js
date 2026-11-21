import React from 'react';
import { View } from 'react-native';
import { colors } from '../styles/globalStyles';

function dosDigitos(valor) {
  return String(valor).padStart(2, '0');
}

/** "DD/MM/AAAA" -> "AAAA-MM-DD" (formato que espera <input type="date">) */
function valorAISO(valor) {
  const coincidencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(valor || '').trim());
  if (!coincidencia) return '';
  return `${coincidencia[3]}-${coincidencia[2]}-${coincidencia[1]}`;
}

/** "AAAA-MM-DD" -> "DD/MM/AAAA" */
function isoAValor(iso) {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!coincidencia) return '';
  return `${coincidencia[3]}/${coincidencia[2]}/${coincidencia[1]}`;
}

function fechaLocalISO(fecha) {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

/**
 * Versión web del campo de fecha: usa el selector nativo del navegador
 * (<input type="date">), manteniendo el formato DD/MM/AAAA en el estado.
 */
export default function DateField({
  value,
  onChangeText,
  placeholder = 'DD/MM/AAAA',
  maximumDate,
  minimumDate,
}) {
  const hoy = new Date();
  const fechaMaxima = maximumDate ?? hoy;
  const fechaMinima = minimumDate ?? new Date(1900, 0, 1);

  return (
    <View style={{ width: '100%', marginVertical: 10 }}>
      <input
        type="date"
        value={valorAISO(value)}
        min={fechaLocalISO(fechaMinima)}
        max={fechaLocalISO(fechaMaxima)}
        onChange={(event) => onChangeText?.(isoAValor(event.target.value))}
        aria-label={placeholder}
        style={{
          height: 40,
          width: '100%',
          boxSizing: 'border-box',
          padding: '0 10px',
          border: `1px solid ${colors.border}`,
          borderRadius: 2,
          backgroundColor: colors.white,
          fontSize: 16,
          color: value ? '#111827' : '#9ca3af',
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />
    </View>
  );
}
