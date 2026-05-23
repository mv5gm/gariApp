import { View, Text, Image, TextInput, Pressable, ScrollView } from "react-native";
import icon from '../assets/icon.png';
import globalStyles from '../styles/globalStyles';
import { colors } from '../styles/globalStyles';
import { Link } from "expo-router";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Banner } from '../components/banner';
import React from 'react';

export default function Perfil() {
  return (
    <ScrollView style={globalStyles.container}>
      <Banner/>  
      <View style={globalStyles.containerSecondary}>
        <Text style={globalStyles.title}>
          <FontAwesome name="user-circle-o" size={50} color={colors.gray} style={{margin:5}} />
          Editar Perfil
        </Text>
        
        <Text style={globalStyles.label}>Cambiar Correo</Text>  
        <TextInput
          style={globalStyles.input}
          placeholder="Correo"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Pressable style={globalStyles.button}  >
          <Text style={globalStyles.buttonText}>Cambiar</Text>
        </Pressable>          
        
        <View style={globalStyles.hr}/>
        
        <Text style={globalStyles.label}>Cambiar Usuario</Text>
          <TextInput
          style={globalStyles.input}
          placeholder="Usuario"
          />
        <Pressable style={globalStyles.button}  >
          <Text style={globalStyles.buttonText}>Cambiar</Text>
        </Pressable>
        
        <View style={globalStyles.hr}/>

        <Text style={globalStyles.label}>Contraseña actual</Text>
          <TextInput
          style={globalStyles.input}
          placeholder="Contraseña Actual"
          textContentType="password"
          secureTextEntry/>
        <Text style={globalStyles.label}>Contraseña nueva</Text>
          <TextInput
          style={globalStyles.input}
          placeholder="Nueva Contraseña"
          textContentType="password"
          secureTextEntry/>
        <Pressable style={globalStyles.button}  >
          <Text style={globalStyles.buttonText}>Cambiar</Text>
        </Pressable> 
      </View>
    </ScrollView>
    
  );
}