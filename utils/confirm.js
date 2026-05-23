import { Alert } from 'react-native';

export default function confirmAction(message = '¿Estás seguro?') {
  return new Promise((resolve) => {
    try {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        const ok = window.confirm(message);
        resolve(!!ok);
        return;
      }

      Alert.alert(
        '',
        message,
        [
          { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Aceptar', onPress: () => resolve(true) },
        ],
        { cancelable: false }
      );
    } catch (e) {
      console.warn('confirmAction error', e);
      resolve(false);
    }
  });
}
