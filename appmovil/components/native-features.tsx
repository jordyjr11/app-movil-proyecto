import React, { useState } from 'react';
import { ScrollView, View, Text, Button, Image, StyleSheet } from 'react-native';
import { useCamera } from '../hooks/useCamera';
import { useGeolocation } from '../hooks/useGeolocation';
import { API_URL } from '../constants/api';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

export default function NativeFeatures() {
  const { image, takePhoto } = useCamera();
  const { location, getLocation } = useGeolocation();

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');

  // --- Probar conexión backend ---
 const testBackend = async () => {
  try {
    const token = await SecureStore.getItemAsync('token');
    console.log("Token guardado:", token); // <-- Verifica que sea JWT

    if (!token) throw new Error('No hay token guardado');

    const res = await fetch(`${API_URL}/dashboard/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log("Respuesta cruda:", res.status, await res.text()); // <-- debug

    if (res.status === 401) throw new Error('Token inválido o expirado');
    if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`);

    const data = await res.json();
    setMensaje(`Conectado al backend ✅\nUsuario: ${data.usuario}`);
    setError('');
  } catch (err: unknown) {
    console.error(err);
    if (err instanceof Error) {
      setError('Error de conexión ❌: ' + err.message);
    } else {
      setError('Error de conexión ❌: Ocurrió un error inesperado');
    }
    setMensaje('');
  }
};

  const handleTakePhoto = async () => {
    try {
      await takePhoto();
      setMensaje('📸 Foto tomada');
      setError('');
    } catch (err: any) {
      setError(err.message);
      setMensaje('');
    }
  };

  const handleGetLocation = async () => {
    try {
      await getLocation();
      setMensaje('📍 Ubicación obtenida');
      setError('');
    } catch (err: any) {
      setError(err.message);
      setMensaje('');
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('token');
    router.replace('/login');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📱 Funciones Nativas - Debug</Text>

      {/* Foto */}
      <View style={styles.buttonContainer}>
        <Button title="📸 Tomar Foto" onPress={handleTakePhoto} color="#4D79FF" />
      </View>
      {image && <Image source={{ uri: image }} style={styles.image} />}

      {/* Ubicación */}
      <View style={styles.buttonContainer}>
        <Button title="📍 Obtener Ubicación" onPress={handleGetLocation} color="#4DFF88" />
      </View>
      {location && (
        <Text style={styles.text}>
          Lat: {location.coords.latitude}{"\n"}
          Lon: {location.coords.longitude}
        </Text>
      )}

      {/* Backend */}
      <View style={styles.buttonContainer}>
        <Button title="🔗 Probar Backend" onPress={testBackend} color="#FFAA33" />
      </View>

      {/* Mensajes */}
      {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {debugInfo ? <Text style={styles.debug}>{debugInfo}</Text> : null}

      {/* Logout */}
      <View style={styles.buttonContainer}>
        <Button title="Cerrar sesión" color="#FF4D4D" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center' },
  title: { fontSize: 26, marginBottom: 20, color: '#333', fontWeight: 'bold' },
  image: { width: 250, height: 250, marginVertical: 10, borderRadius: 12 },
  text: { marginTop: 10, textAlign: 'center', fontSize: 16, color: '#555' },
  mensaje: { color: 'green', marginTop: 15, fontSize: 16, textAlign: 'center' },
  error: { color: 'red', marginTop: 15, fontSize: 16, textAlign: 'center' },
  debug: { color: '#333', marginTop: 15, fontSize: 14, textAlign: 'center', fontFamily: 'monospace' },
  buttonContainer: { marginTop: 15, width: '100%' },
});