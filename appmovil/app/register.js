import React, { useState } from "react";
import { View, TextInput, Button, Text, StyleSheet } from "react-native";
import { router } from "expo-router";

export default function RegisterScreen() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {

    try {

      const response = await fetch("http://192.168.1.124:8000/api/register/", {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          username,
          password
        })
      });

      if(response.ok){

        alert("Usuario creado");

        router.replace("/login");

      }else{

        alert("Error al registrar");

      }

    } catch(error){

      alert("Error de conexión: " + error.message);

    }

  };

  return (

    <View style={styles.container}>

      <Text style={styles.titulo}>Registro</Text>

      <TextInput
        style={styles.input}
        placeholder="Usuario"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Registrar" onPress={register} />

    </View>

  );

}

const styles = StyleSheet.create({

  container:{
    flex:1,
    justifyContent:"center",
    padding:20
  },

  titulo:{
    fontSize:28,
    textAlign:"center",
    marginBottom:30
  },

  input:{
    borderWidth:1,
    borderColor:"#ccc",
    padding:10,
    marginBottom:15,
    borderRadius:5
  }

});