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
      const response = await fetch("http://192.168.1.28:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        try {
          await SecureStore.setItemAsync("token", data.access);
          router.replace("/home"); // Redirige al native features
        } catch (err) {
          const e = err instanceof Error ? err : new Error("Error inesperado");
          Alert.alert("Error", e.message);
        }
      } else {
        Alert.alert("Login fallido", data.error || "Credenciales incorrectas");
      }

    } catch (err) {
      const e = err instanceof Error ? err : new Error("Error inesperado");
      Alert.alert("Error de conexión", e.message);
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