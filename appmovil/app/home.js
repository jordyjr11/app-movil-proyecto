import React, { useState, useEffect } from 'react';
import { ScrollView, View, Text, Button, StyleSheet } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import NativeFeatures from '../components/native-features';

export default function Home() {
  const [usuario, setUsuario] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);

    try {
      const token = await SecureStore.getItemAsync('token');

      if (!token) {
        router.replace('/login');
        return;
      }

      const response = await fetch('http://192.168.1.15:8000/api/dashboard/', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        await SecureStore.deleteItemAsync('token');
        router.replace('/login');
        return;
      }

      const data = await response.json();

      setUsuario(data.usuario || 'Usuario');
      setMensaje(data.mensaje || 'Bienvenido al sistema');
    } catch (error) {
      console.log('Error dashboard:', error);
      setMensaje('⚠️ No se pudo cargar el dashboard');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('token');
    } catch (error) {
      console.log('Error al eliminar token:', error);
    } finally {
      router.replace('/login');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <NativeFeatures />

      <View style={styles.aiButton}>
        <Button
          title="Diagnóstico IA 🌿"
          onPress={() => router.push('/diagnostico')}
          color="#4CAF50"
        />
      </View>

      <Text style={styles.titulo}>Dashboard</Text>
      <Text style={styles.texto}>Usuario: {usuario}</Text>
      <Text style={styles.texto}>{mensaje}</Text>

      <View style={styles.logoutButton}>
        <Button
          title="Cerrar sesión"
          onPress={logout}
          color="#FF4D4D"
        />
      </View>

      {loading && <Text style={styles.loading}>Cargando...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    padding: 16,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 20,
  },
  texto: {
    fontSize: 18,
    marginBottom: 10,
  },
  aiButton: {
    marginTop: 20,
    width: '80%',
  },
  logoutButton: {
    marginTop: 20,
    width: '60%',
  },
  loading: {
    marginTop: 10,
    fontSize: 16,
    color: 'gray',
  },
});