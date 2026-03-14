import React, { useState } from "react";
import { View, TextInput, Button, Text, StyleSheet } from "react-native";
import * as SecureStore from 'expo-secure-store';
import { router } from "expo-router";

export default function LoginScreen() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {

    try {

      const response = await fetch("http://192.168.1.124:8000/api/login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await response.json();

      if (response.ok) {

        try {

          await SecureStore.setItemAsync("token", data.access);

          router.replace("/home");

        } catch (error) {

          alert("Error al guardar token: " + error.message);

        }

      } else {

        alert("Credenciales incorrectas");

      }

    } catch (error) {

      alert("Error de conexión: " + error.message);

    }

  };

  return (

    <View style={styles.container}>

      <Text style={styles.titulo}>Login</Text>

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

      <Button title="Iniciar sesión" onPress={login} />

      <Text
        style={styles.link}
        onPress={() => router.push("/register")}
      >
        Crear cuenta
      </Text>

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
  },

  link:{
    marginTop:20,
    textAlign:"center",
    color:"blue"
  }

});