import React, { useState } from "react";
import { View, TextInput, Button, Text, StyleSheet, Alert } from "react-native";
import * as SecureStore from 'expo-secure-store';
import { router } from "expo-router";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Por favor ingresa usuario y contraseña");
      return;
    }

    try {
      const response = await fetch("http://192.168.1.15:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const text = await response.text();
      console.log("RESPUESTA LOGIN:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        Alert.alert("Error", "La respuesta del backend no es JSON válido");
        return;
      }

      if (response.ok) {
        if (!data.access) {
          Alert.alert("Error", "No se recibió token");
          return;
        }

        await SecureStore.setItemAsync("token", data.access);
        Alert.alert("Éxito", "Login correcto");

        router.replace("/home");
      } else {
        Alert.alert("Login fallido", data.error || data.detail || "Credenciales incorrectas");
      }

    } catch (err) {
      const e = err instanceof Error ? err : new Error("Error inesperado");
      Alert.alert("Error de conexión", e.message);
      console.log("ERROR LOGIN:", e);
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
        autoCapitalize="none"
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
    padding:20,
    backgroundColor: "#fff"
  },
  titulo:{
    fontSize:28,
    textAlign:"center",
    marginBottom:30,
    color: "#000"
  },
  input:{
    borderWidth:1,
    borderColor:"#ccc",
    padding:10,
    marginBottom:15,
    borderRadius:5,
    color:"#000"
  },
  link:{
    marginTop:20,
    textAlign:"center",
    color:"#0000EE"
  }
});