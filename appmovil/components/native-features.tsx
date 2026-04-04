import React, { useState } from 'react';
import { ScrollView, View, Text, Button, Image, StyleSheet } from 'react-native';
import { useCamera } from '../hooks/useCamera';
import { useGeolocation } from '../hooks/useGeolocation';
import { API_URL } from '../constants/api';

export default function NativeFeatures() {
  const { image, takePhoto } = useCamera();
  const { location, getLocation } = useGeolocation();

  const [mensaje, setMensaje] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [debugInfo, setDebugInfo] = useState<string>('');

  const testBackend = async (): Promise<void> => {
    try {
      setMensaje('');
      setError('');
      setDebugInfo(`Probando conexión a: ${API_URL}/api/dashboard/`);

      const response = await fetch(`${API_URL}/api/dashboard/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const text = await response.text();

      setMensaje('✅ Backend responde correctamente');
      setDebugInfo(text);
    } catch (err: any) {
      setError('❌ Error de conexión: ' + err.message);
      setDebugInfo(`URL usada: ${API_URL}`);
    }
  };

  const handleTakePhoto = async (): Promise<void> => {
    try {
      await takePhoto();
      setMensaje('📸 Foto tomada');
      setError('');
      setDebugInfo('');
    } catch (err: any) {
      setError(err.message);
      setMensaje('');
    }
  };

  const handleGetLocation = async (): Promise<void> => {
    try {
      await getLocation();
      setMensaje('📍 Ubicación obtenida');
      setError('');
      setDebugInfo('');
    } catch (err: any) {
      setError(err.message);
      setMensaje('');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📱 Funciones Nativas</Text>

      <View style={styles.buttonContainer}>
        <Button title="📸 Tomar Foto" onPress={handleTakePhoto} color="#4D79FF" />
      </View>

      {image && <Image source={{ uri: image }} style={styles.image} />}

      <View style={styles.buttonContainer}>
        <Button title="📍 Obtener Ubicación" onPress={handleGetLocation} color="#4DFF88" />
      </View>

      {location && (
        <Text style={styles.text}>
          Lat: {location.coords.latitude}{'\n'}
          Lon: {location.coords.longitude}
        </Text>
      )}

      <View style={styles.buttonContainer}>
        <Button title="🔗 Probar Backend" onPress={testBackend} color="#FFAA33" />
      </View>

      {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {debugInfo ? <Text style={styles.debug}>{debugInfo}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    marginBottom: 20,
    color: '#333',
    fontWeight: 'bold',
  },
  image: {
    width: 250,
    height: 250,
    marginVertical: 10,
    borderRadius: 12,
  },
  text: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 16,
    color: '#555',
  },
  mensaje: {
    color: 'green',
    marginTop: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  error: {
    color: 'red',
    marginTop: 15,
    fontSize: 16,
    textAlign: 'center',
  },
  debug: {
    color: '#333',
    marginTop: 15,
    fontSize: 14,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 15,
    width: '100%',
  },
});