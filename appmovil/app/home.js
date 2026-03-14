import { View, Text, Button, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import * as SecureStore from 'expo-secure-store';
import { router } from "expo-router";

export default function Home() {

  const [usuario,setUsuario] = useState("");
  const [mensaje,setMensaje] = useState("");

  useEffect(()=>{
    cargarDatos();
  },[]);

  const cargarDatos = async()=>{

    try {

      const token = await SecureStore.getItemAsync("token");

      const response = await fetch("http://192.168.1.124:8000/api/dashboard/",{
        method:"GET",
        headers:{
          "Authorization":`Bearer ${token}`,
          "Content-Type":"application/json"
        }
      });

      if(response.status === 401){

        await SecureStore.deleteItemAsync("token");
        router.replace("/login");
        return;

      }

      const data = await response.json();

      setUsuario(data.usuario);
      setMensaje(data.mensaje);

    } catch(error){

      alert("Error de conexión: " + error.message);

    }

  };

  const logout = async()=>{

    try {

      await SecureStore.deleteItemAsync("token");

      router.replace("/login");

    } catch (error) {

      console.log("Error al eliminar token:", error);
      router.replace("/login");

    }

  };

  return(

    <View style={styles.container}>

      <Text style={styles.titulo}>Dashboard</Text>

      <Text style={styles.texto}>Usuario: {usuario}</Text>

      <Text style={styles.texto}>{mensaje}</Text>

      <Button title="Cerrar sesión" onPress={logout}/>

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    justifyContent:"center",
    alignItems:"center"
  },

  titulo:{
    fontSize:28,
    marginBottom:20
  },

  texto:{
    fontSize:18,
    marginBottom:10
  }

});