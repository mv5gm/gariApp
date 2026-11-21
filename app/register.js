import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TextInput, 
  Pressable, 
  ToastAndroid, 
  Platform, 
  ScrollView,
  ActivityIndicator 
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
// eslint-disable-next-line import/no-duplicates
import { colors } from '../styles/globalStyles';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, useRouter } from "expo-router";
import { Picker } from '@react-native-picker/picker';
import { API_BASE,API_HOST } from '../utils/apiConfig';
import { pickProfileImage, takeProfileImage, appendFotoPerfil } from '../utils/fotoPerfil';
import { fechaToISO } from '../utils/fecha';
import DateField from '../components/DateField';

const JERARQUIAS_POR_DEFECTO = [
  'Funcionario(a)',
  'Oficial I',
  'Oficial II',
  'Oficial III',
  'Supervisor I',
  'Supervisor II',
  'Supervisor III',
  'Coordinador I',
  'Coordinador II',
  'Coordinador III',
];

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [cedula, setCedula] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [jerarquia, setJerarquia] = useState('');
  const [estadoId, setEstadoId] = useState('');
  const [municipioId, setMunicipioId] = useState('');
  const [fotoAsset, setFotoAsset] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Estados para datos
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [jerarquias, setJerarquias] = useState(JERARQUIAS_POR_DEFECTO);
  
  // Estados para carga
  const [loadingEstados, setLoadingEstados] = useState(true);
  const [loadingMunicipios, setLoadingMunicipios] = useState(false);

  // Cargar estados al iniciar
  useEffect(() => {
    loadEstados();
    loadJerarquias();
    
    // Verificar si ya hay sesión
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('user');
        if (raw) {
          // Ya hay sesión, ir a home
          router.replace('/home');
        }
      } catch (e) {
        console.warn('Error comprobando sesión en registro:', e);
      }
    })();
  }, []);

  // Cargar municipios cuando cambia el estado
  useEffect(() => {
    if (estadoId) {
      loadMunicipios(estadoId);
    } else {
      setMunicipios([]);
      setMunicipioId('');
    }
  }, [estadoId]);

  // Función para cargar estados desde la API
  const loadEstados = async () => {
    try {
      setLoadingEstados(true);
      // Asumo que tienes una ruta para estados, si no, puedes usar datos estáticos
      // O crear la ruta en tu backend: Route::get('estados', function() { return Estado::all(); });
      const res = await fetch(`${API_BASE}/estados`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (res.ok) {
        const data = await res.json();
        // Si la API devuelve un array directo
        if (Array.isArray(data)) {
          setEstados(data);
        } 
        // Si la API devuelve {success: true, data: [...]}
        else if (data.success && Array.isArray(data.data)) {
          setEstados(data.data);
        } else {
          console.warn('Formato de estados no esperado:', data);
          // Si no hay API de estados, usar datos estáticos
          setEstados(getEstadosEstaticos());
        }
      } else {
        throw new Error('Error al cargar estados');
      }
    } catch (error) {
      console.warn('Error cargando estados:', error);
      // Usar datos estáticos como fallback
      setEstados(getEstadosEstaticos());
    } finally {
      setLoadingEstados(false);
    }
  };

  // Datos estáticos de estados (como fallback)
  const getEstadosEstaticos = () => {
    return [
      { id: 1, nombre: 'Amazonas' },
      { id: 2, nombre: 'Anzoátegui' },
      { id: 3, nombre: 'Apure' },
      { id: 4, nombre: 'Aragua' },
      { id: 5, nombre: 'Barinas' },
      { id: 6, nombre: 'Bolívar' },
      { id: 7, nombre: 'Carabobo' },
      { id: 8, nombre: 'Cojedes' },
      { id: 9, nombre: 'Delta Amacuro' },
      { id: 10, nombre: 'Distrito Capital' },
      { id: 11, nombre: 'Falcón' },
      { id: 12, nombre: 'Guárico' },
      { id: 13, nombre: 'Lara' },
      { id: 14, nombre: 'Mérida' },
      { id: 15, nombre: 'Miranda' },
      { id: 16, nombre: 'Monagas' },
      { id: 17, nombre: 'Nueva Esparta' },
      { id: 18, nombre: 'Portuguesa' },
      { id: 19, nombre: 'Sucre' },
      { id: 20, nombre: 'Táchira' },
      { id: 21, nombre: 'Trujillo' },
      { id: 22, nombre: 'Vargas' },
      { id: 23, nombre: 'Yaracuy' },
      { id: 24, nombre: 'Zulia' },
    ];
  };

  // Cargar jerarquías desde la API (con fallback local)
  const loadJerarquias = async () => {
    try {
      const res = await fetch(`${API_BASE}/android/jerarquias`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) return;

      const data = await res.json();
      const lista = Array.isArray(data) ? data : data?.data;

      if (Array.isArray(lista) && lista.length > 0) {
        setJerarquias(lista);
      }
    } catch (error) {
      console.warn('Error cargando jerarquías:', error);
    }
  };

  // Función para cargar municipios desde la API
  const loadMunicipios = async (estadoId) => {
    try {
      setLoadingMunicipios(true);
      setMunicipioId(''); // Resetear municipio seleccionado
      
      const res = await fetch(`${API_BASE}/municipios/${estadoId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (res.ok) {
        const data = await res.json();
        // Si la API devuelve un array directo
        if (Array.isArray(data)) {
          setMunicipios(data);
        } 
        // Si la API devuelve {success: true, data: [...]}
        else if (data.success && Array.isArray(data.data)) {
          setMunicipios(data.data);
        } else {
          console.warn('Formato de municipios no esperado:', data);
          setMunicipios([]);
        }
      } else {
        throw new Error('Error al cargar municipios');
      }
    } catch (error) {
      console.warn('Error cargando municipios:', error);
      setMunicipios([]);
      if (Platform.OS === 'android') {
        ToastAndroid.show('Error cargando municipios', ToastAndroid.LONG);
      } else {
        alert('Error', 'No se pudieron cargar los municipios');
      }
    } finally {
      setLoadingMunicipios(false);
    }
  };

  // Validar formulario
  const validateForm = () => {
    if (!name.trim()) {
      showAlert('Error', 'El nombre es requerido');
      return false;
    }

    if (!cedula.trim()) {
      showAlert('Error', 'La cédula es requerida');
      return false;
    }
    
    if (!fechaNacimiento.trim()) {
      showAlert('Error', 'La fecha de nacimiento es requerida');
      return false;
    }
    
    if (!fechaToISO(fechaNacimiento)) {
      showAlert('Error', 'Ingrese una fecha de nacimiento válida (DD/MM/AAAA)');
      return false;
    }
    
    if (!jerarquia) {
      showAlert('Error', 'Seleccione una jerarquía');
      return false;
    }
    
    if (!email.trim()) {
      showAlert('Error', 'El correo electrónico es requerido');
      return false;
    }
    
    // Validación simple de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert('Error', 'Ingrese un correo electrónico válido');
      return false;
    }
    
    if (!password) {
      showAlert('Error', 'La contraseña es requerida');
      return false;
    }
    
    if (password.length < 6) {
      showAlert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    
    if (password !== confirmPassword) {
      showAlert('Error', 'Las contraseñas no coinciden');
      return false;
    }
    
    if (!estadoId) {
      showAlert('Error', 'Seleccione un estado');
      return false;
    }
    
    if (!municipioId) {
      showAlert('Error', 'Seleccione un municipio');
      return false;
    }
    
    return true;
  };

  // Función para mostrar alertas
  const showAlert = (title, message) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(`${title}: ${message}`, ToastAndroid.LONG);
    } else {
      alert(`${title}: ${message}`);
    }
  };

  const seleccionarFoto = async (origen = 'galeria') => {
    let resultado;

    try {
      resultado =
        origen === 'camara' ? await takeProfileImage() : await pickProfileImage();
    } catch (e) {
      showAlert('Error', e?.message || 'No se pudo obtener la imagen');
      return;
    }

    const { cancelled, asset, error } = resultado;
    if (cancelled) {
      if (error) showAlert('Error', error);
      return;
    }
    setFotoAsset(asset);
  };

  // Función para manejar el registro
  async function handleRegister() {
    // Validar formulario
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      const form = new FormData();
      form.append('name', name.trim());
      form.append('cedula', cedula.trim());
      form.append('email', email.trim().toLowerCase());
      form.append('password', password);
      form.append('fecha_nacimiento', fechaToISO(fechaNacimiento));
      form.append('jerarquias', jerarquia);
      form.append('municipio_id', String(municipioId));
      await appendFotoPerfil(form, fotoAsset);
      
      // Enviar solicitud a la API
      const res = await fetch(`${API_BASE}/android/register`, {
        method: 'POST',
        headers: { 
          'Accept': 'application/json'
        },
        body: form,
      });
      
      let data = null;
      let msg = 'Respuesta recibida';
      
      try {
        data = await res.json();
        msg = data?.message || msg;
        
        if (data?.success) {
          // Registro exitoso
          showAlert('Éxito', 'Usuario registrado correctamente');
          
          // Auto-login después del registro exitoso (opcional)
          try {
            const loginRes = await fetch(`${API_BASE}/android/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ cedula: cedula.trim(), password }),
            });
            
            if (loginRes.ok) {
              const loginData = await loginRes.json();
              if (loginData.success) {
                const user = Array.isArray(loginData.data) ? loginData.data[0] : loginData.data;
                await AsyncStorage.setItem('user', JSON.stringify(user));
                if (loginData.token) {
                  await AsyncStorage.setItem('user_token', loginData.token);
                }
                router.replace('/home');
                return;
              }
            }
          } catch (loginError) {
            console.warn('Error en auto-login:', loginError);
          }
          
          // Si el auto-login falla, redirigir al login
          router.replace('/');
          
        } else {
          // Error en el registro
          showAlert('Error', msg || 'Error en el registro');
        }
        
      } catch (e) {
        // Respuesta no es JSON válido
        console.warn('Error parseando respuesta JSON:', e);
        msg = res.statusText || 'Error en el servidor';
        showAlert('Error', msg);
      }
      
    } catch (error) {
      // Error de conexión
      console.warn('Error de conexión:', error);
      const errMsg = error?.message || 'Error de conexión al servidor';
      showAlert('Error', errMsg);
      
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.containerSecondary}>
        <View style={{ position: 'absolute', right: 20, top: 20, width: '50' }}>
          <Image source={icon} style={{ width: 50, height: 50 }} />
        </View>
        <View style={{ marginTop: 20 }}></View>
        <Text style={[globalStyles.text,{textAlign: 'left', fontSize: 20, fontWeight: 'bold'}]}>
          Registro de Usuario
        </Text>

        <View style={{ alignItems: 'center', marginVertical: 10, width: '100%' }}>
          <View style={{
            width: 110,
            height: 110,
            borderRadius: 55,
            backgroundColor: colors.gray,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: 2,
            borderColor: colors.primary,
          }}>
            {fotoAsset?.uri ? (
              <Image
                source={{ uri: fotoAsset.uri }}
                style={{ width: 106, height: 106 }}
                resizeMode="cover"
              />
            ) : (
              <FontAwesome name="camera" size={40} color="white" />
            )}
          </View>
          <Text style={[globalStyles.textSmall, { marginTop: 5, marginBottom: 0 }]}>
            Foto de perfil (opcional)
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8, width: '100%' }}>
            <Pressable
              style={[globalStyles.button, { flex: 1, marginVertical: 0 }]}
              onPress={() => seleccionarFoto('camara')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <FontAwesome name="camera" size={16} color="white" />
                <Text style={globalStyles.buttonText}>Tomar Foto</Text>
              </View>
            </Pressable>
            <Pressable
              style={[globalStyles.button, { flex: 1, marginVertical: 0 }]}
              onPress={() => seleccionarFoto('galeria')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <FontAwesome name="image" size={16} color="white" />
                <Text style={globalStyles.buttonText}>Subir Imagen</Text>
              </View>
            </Pressable>
          </View>
        </View>
        
        {/* Nombre */}
        <Text style={globalStyles.label}>Nombre Completo</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Ingrese su nombre completo"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* Cédula */}
        <Text style={globalStyles.label}>Cédula</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Ingrese su cédula"
          value={cedula}
          onChangeText={setCedula}
          keyboardType="number-pad"
        />
        
        {/* Email */}
        <Text style={globalStyles.label}>Correo Electrónico</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Correo Electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        {/* Contraseña */}
        <Text style={globalStyles.label}>Contraseña</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Contraseña (mínimo 6 caracteres)"
          textContentType="password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        
        {/* Confirmar Contraseña */}
        <Text style={globalStyles.label}>Confirmar Contraseña</Text>
        <TextInput
          style={globalStyles.input}
          placeholder="Confirme su contraseña"
          textContentType="password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        
        {/* Fecha de Nacimiento */}
        <Text style={globalStyles.label}>Fecha de Nacimiento</Text>
        <DateField
          value={fechaNacimiento}
          onChangeText={setFechaNacimiento}
          placeholder="DD/MM/AAAA"
        />
        
        {/* Jerarquía */}
        <Text style={globalStyles.label}>Jerarquía</Text>
        <View style={globalStyles.select}>
          <Picker
            selectedValue={jerarquia}
            onValueChange={(value) => setJerarquia(value)}
          >
            <Picker.Item label="Seleccione una jerarquía" value="" />
            {jerarquias.map((item) => (
              <Picker.Item
                key={item}
                label={item}
                value={item}
              />
            ))}
          </Picker>
        </View>
        
        {/* Estado */}
        <Text style={globalStyles.label}>Estado</Text>
        {loadingEstados ? (
          <View style={globalStyles.select}>
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 10 }}>Cargando estados...</Text>
          </View>
        ) : (          
          <View style={globalStyles.select}> 
            <Picker
              selectedValue={estadoId}
              onValueChange={(value) => setEstadoId(value)}
            >
            <Picker.Item label="Seleccione un estado" value=""  />
              {estados.map((estado) => (
                <Picker.Item 
                  key={estado.id} 
                  label={estado.nombre} 
                  value={estado.id} 
                />
              ))}
            </Picker>
          </View>
        )}
        {/* Municipio */}
        <Text style={globalStyles.label}>Municipio</Text>
        {!estadoId ? (
          <View style={globalStyles.select}>
            <Text style={{ padding: 10, color: '#999' }}>
              Seleccione un estado primero
            </Text>
          </View>
        ) : loadingMunicipios ? (
          <View style={globalStyles.select}>
            <ActivityIndicator size="small" />
            <Text style={{ marginLeft: 10 }}>Cargando municipios...</Text>
          </View>
        ) : (
          <View style={globalStyles.select}>
            <Picker
              selectedValue={municipioId}
              onValueChange={(value) => setMunicipioId(value)}
              enabled={municipios.length > 0}
            >
              <Picker.Item label="Seleccione un municipio" value="" />
              {municipios.map((municipio) => (
                <Picker.Item 
                  key={municipio.id} 
                  label={municipio.nombre} 
                  value={municipio.id} 
                />
              ))}
            </Picker>
          </View>
        )}
        
        {/* Botón de Registro */}
        <Pressable 
          style={[globalStyles.button, loading && { opacity: 0.7 }]} 
          onPress={handleRegister} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={globalStyles.buttonText}>Registrarse</Text>
          )}
        </Pressable>
        
        {/* Enlaces */}
        <View style={{ margin: 10 }}></View>
        <Link href="/">
          <Text style={globalStyles.link}>¿Ya tienes una cuenta? Inicia sesión aquí.</Text>
        </Link>
        
        <Text style={globalStyles.textSmall}>
          Todos los campos son obligatorios
        </Text>
      </View>
    </ScrollView>  
  );
}