import React, { useState } from 'react';
import { View, Text, Pressable, Modal, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import globalStyles, { colors } from '../styles/globalStyles';

const ANIO_MINIMO = 1900;
const FECHA_POR_DEFECTO = new Date(2000, 0, 1);

function dosDigitos(valor) {
  return String(valor).padStart(2, '0');
}

/** Date -> "DD/MM/AAAA" */
export function fechaAValor(fecha) {
  return `${dosDigitos(fecha.getDate())}/${dosDigitos(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;
}

/** "DD/MM/AAAA" -> Date (o fecha por defecto si no es válida) */
export function valorAFecha(valor) {
  const coincidencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(valor || '').trim());
  if (!coincidencia) return FECHA_POR_DEFECTO;

  const fecha = new Date(
    Number(coincidencia[3]),
    Number(coincidencia[2]) - 1,
    Number(coincidencia[1])
  );
  return Number.isNaN(fecha.getTime()) ? FECHA_POR_DEFECTO : fecha;
}

/**
 * Campo de fecha de nacimiento con selector nativo.
 * Muestra el valor en formato DD/MM/AAAA.
 */
export default function DateField({
  value,
  onChangeText,
  placeholder = 'DD/MM/AAAA',
  maximumDate,
  minimumDate,
}) {
  const [mostrar, setMostrar] = useState(false);
  const [fechaTemporal, setFechaTemporal] = useState(FECHA_POR_DEFECTO);

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fechaMaxima = maximumDate ?? hoy;
  const fechaMinima = minimumDate ?? new Date(ANIO_MINIMO, 0, 1);

  const abrir = () => {
    setFechaTemporal(valorAFecha(value));
    setMostrar(true);
  };

  const confirmar = (fecha) => {
    if (fecha) onChangeText?.(fechaAValor(fecha));
    setMostrar(false);
  };

  const alCambiarAndroid = (event, fechaSeleccionada) => {
    setMostrar(false);
    if (event?.type === 'set' && fechaSeleccionada) {
      confirmar(fechaSeleccionada);
    }
  };

  return (
    <>
      <Pressable
        onPress={abrir}
        style={[globalStyles.input, styles.campo]}
        accessibilityRole="button"
        accessibilityLabel={
          value ? `Fecha de nacimiento ${value}` : 'Seleccionar fecha de nacimiento'
        }
      >
        <Text style={value ? styles.valor : styles.placeholder}>
          {value || placeholder}
        </Text>
        <FontAwesome name="calendar" size={16} color={colors.textMuted} />
      </Pressable>

      {mostrar && Platform.OS === 'android' && (
        <DateTimePicker
          value={fechaTemporal}
          mode="date"
          display="default"
          maximumDate={fechaMaxima}
          minimumDate={fechaMinima}
          onChange={alCambiarAndroid}
        />
      )}

      {Platform.OS === 'ios' && (
        <Modal
          visible={mostrar}
          transparent
          animationType="slide"
          onRequestClose={() => setMostrar(false)}
        >
          <View style={styles.overlay}>
            <View style={styles.hoja}>
              <View style={styles.barra}>
                <Pressable onPress={() => setMostrar(false)} hitSlop={8}>
                  <Text style={styles.cancelar}>Cancelar</Text>
                </Pressable>
                <Pressable onPress={() => confirmar(fechaTemporal)} hitSlop={8}>
                  <Text style={styles.listo}>Listo</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={fechaTemporal}
                mode="date"
                display="spinner"
                maximumDate={fechaMaxima}
                minimumDate={fechaMinima}
                onChange={(event, fechaSeleccionada) => {
                  if (fechaSeleccionada) setFechaTemporal(fechaSeleccionada);
                }}
                style={styles.picker}
              />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  valor: {
    fontSize: 16,
    color: '#111827',
  },
  placeholder: {
    fontSize: 16,
    color: '#9ca3af',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  hoja: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingBottom: 20,
  },
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancelar: {
    fontSize: 16,
    color: colors.textMuted,
  },
  listo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  picker: {
    alignSelf: 'stretch',
  },
});
