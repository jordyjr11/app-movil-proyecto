import React, { useState } from "react";
import { View, TextInput, Button, Text, StyleSheet } from "react-native";
import { router } from "expo-router";

export default function RegisterScreen() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const register = async () => {

    // Limpiar mensajes anteriores
    setMensaje("");
    setError("");

    // --- Validación de campos ---
    if (!username || !password) {
      setError("Por favor ingresa usuario y contraseña");
      return;
    }

    try {
      const response = await fetch("http://192.168.1.28:8000/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        setMensaje(data.mensaje || "Usuario creado correctamente");
        // Redirige a login después de 1.5 segundos
        setTimeout(() => router.replace("/login"), 1500);
      } else {
        setError(data.error || "Error al registrar usuario");
      }

    } catch (err) {
      setError("No se pudo conectar al backend: " + err.message);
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

      {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20
  },
  titulo: {
    fontSize: 28,
    textAlign: "center",
    marginBottom: 30
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5
  },
  mensaje: {
    color: "green",
    marginTop: 15,
    textAlign: "center",
    fontSize: 16
  },
  error: {
    color: "red",
    marginTop: 15,
    textAlign: "center",
    fontSize: 16
  }
});