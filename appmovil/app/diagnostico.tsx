import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as SecureStore from "expo-secure-store";
import { enviarDiagnostico } from "../services/diagnostico";

export default function DiagnosticoScreen() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [resultado, setResultado] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      setError("Permiso de cámara denegado");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });
    if (result.canceled || !result.assets?.length) return;
    setPhotoUri(result.assets[0].uri);
    setError("");
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      setError("Permiso de galería denegado");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.5,
    });
    if (result.canceled || !result.assets?.length) return;
    setPhotoUri(result.assets[0].uri);
    setError("");
  };

  const handleDiagnostico = async () => {
    if (!photoUri) {
      setError("Selecciona una foto primero");
      return;
    }
    setLoading(true);
    setError("");
    setResultado(null);

    try {
      const token = await SecureStore.getItemAsync("token");
      console.log("TOKEN LEIDO:", token);

      if (!token) {
        setError("No hay sesión activa — vuelve a hacer login");
        return;
      }

      const data = await enviarDiagnostico({ uri: photoUri }, token, null);

      if (data.error) setError(data.error);
      else setResultado(data);
    } catch (e: any) {
      console.log("ERROR CATCH:", e.message);
      setError("Error enviando diagnóstico");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Diagnóstico IA 🌿</Text>

      <TouchableOpacity style={styles.btnBlue} onPress={pickImage}>
        <Text style={styles.btnText}>📷  Tomar Foto</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnGallery} onPress={pickFromGallery}>
        <Text style={styles.btnText}>🖼️  Elegir de Galería</Text>
      </TouchableOpacity>

      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          style={styles.preview}
          resizeMode="cover"
        />
      )}

      <TouchableOpacity
        style={styles.btnGreen}
        onPress={handleDiagnostico}
        disabled={loading}
      >
        <Text style={styles.btnText}>🔍  Enviar Diagnóstico</Text>
      </TouchableOpacity>

      {loading && (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 16 }} />
      )}

      {!!error && <Text style={styles.error}>{error}</Text>}

      {resultado && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Resultado</Text>
          <Text>
            <Text style={styles.label}>Diagnóstico: </Text>
            {resultado.diagnostico}
          </Text>
          <Text>
            <Text style={styles.label}>Confianza: </Text>
            {resultado.confianza}%
          </Text>
          <Text>
            <Text style={styles.label}>Recomendación: </Text>
            {resultado.recomendacion}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8, color: "#2e7d32" },
  btnBlue: { backgroundColor: "#1976D2", padding: 14, borderRadius: 10, alignItems: "center" },
  btnGallery: { backgroundColor: "#7B1FA2", padding: 14, borderRadius: 10, alignItems: "center" },
  btnGreen: { backgroundColor: "#388E3C", padding: 14, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  preview: { width: "100%", height: 220, borderRadius: 10 },
  error: {
    color: "#d32f2f",
    backgroundColor: "#ffebee",
    padding: 10,
    borderRadius: 8,
    textAlign: "center",
  },
  card: { marginTop: 10, padding: 16, backgroundColor: "#e0f7fa", borderRadius: 12, gap: 6 },
  cardTitle: { fontWeight: "bold", fontSize: 16, color: "#00695c", marginBottom: 4 },
  label: { fontWeight: "600" },
});