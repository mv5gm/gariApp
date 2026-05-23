import { ScrollView, View, Text, Image, TextInput, Pressable } from "react-native";
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function Recuperar() {
  return (
    <ScrollView style={globalStyles.container}>
      <View style={globalStyles.containerSecondary}>
        <Image source={icon} style={{ width: 120, height: 120 }} />
        <Text style={globalStyles.title}>
          Recuperar Contraseña
        </Text>
        <Text style={globalStyles.label}>Correo Electrónico</Text>
        <TextInput
        style={globalStyles.input}
        placeholder="Correo"
        textContentType="emailAddress"
        keyboardType="email-address"
        autoCapitalize="none"
        />
        
        <Pressable style={globalStyles.button}  >
          <Text style={globalStyles.buttonText}>Ingresar</Text>
        </Pressable>
        <View style={{margin:10}}></View>
        <Link href="/register" >
        <Text style={globalStyles.link}>
          No tienes una cuenta? Regístrate aquí.
        </Text>
        </Link>  
        <View style={{margin:10}}></View> 
        <Link href="/">    
          <Text style={globalStyles.link}>
            Ya tienes una cuenta? Entrar.
          </Text>
        </Link>
        <Text style={globalStyles.textSmall}>
          Mis conocimientos para ustedes, yo mermo y ustedes crecen
        </Text>
        <Text style={{fontSize: 14, margin: 5,fontStyle: 'italic',fontWeight: 'bold'}}>
          Gustavo Acuña 2023
        </Text>
      </View>
    </ScrollView>  
  );
}