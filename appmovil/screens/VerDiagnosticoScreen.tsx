import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { enviarDiagnostico } from "../services/diagnostico";

// ── Tipos ──────────────────────────────────────────────────────────────────

interface Props {
  token: string;
}

interface DiagnosticoResult {
  usuario: string;
  diagnostico: string;
  confianza: number;
  recomendacion: string;
  ubicacion?: {
    latitud: number | string;
    longitud: number | string;
  };
}

// ── Componente ─────────────────────────────────────────────────────────────

const VerDiagnosticoScreen: React.FC<Props> = ({ token }) => {
  // expo-image-picker v14+ devuelve ImagePickerAsset dentro de `assets[]`
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [resultado, setResultado] = useState<DiagnosticoResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Cámara ───────────────────────────────────────────────────────────────

  const pickImage = async () => {
    try {
      // Pedir permiso de cámara si aún no lo tenemos
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        setError("Permiso de cámara denegado");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        quality: 0.5,
        // base64 solo si tu backend lo necesita; en caso contrario, déjalo en false
        base64: false,
      });

      // En v14+ la propiedad correcta es `canceled` (sin 'l') y los datos están en `assets`
      if (result.canceled || !result.assets || result.assets.length === 0) {
        console.log("Usuario canceló la cámara");
        return;
      }

      setPhotoUri(result.assets[0].uri);
      setError("");
    } catch (err) {
      console.error("Error al tomar la foto:", err);
      setError("No se pudo abrir la cámara");
    }
  };

  // ── Ubicación ────────────────────────────────────────────────────────────

  const getLocation = async (): Promise<Location.LocationObject | null> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permiso de ubicación denegado");
        return null;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      return loc;
    } catch (err) {
      console.error("Error obteniendo ubicación:", err);
      // La ubicación es opcional; no bloqueamos el diagnóstico
      return null;
    }
  };

  // ── Envío ────────────────────────────────────────────────────────────────

  const handleDiagnostico = async () => {
    if (!photoUri) {
      setError("Selecciona una foto primero");
      return;
    }

    setLoading(true);
    setError("");
    setResultado(null);

    // Obtenemos ubicación antes de enviar (es opcional)
    const loc = await getLocation();

    try {
      // Reconstruimos el objeto que espera enviarDiagnostico.
      // Ajusta este objeto según la firma real de tu servicio.
      const photoPayload = { uri: photoUri };

      const data = await enviarDiagnostico(photoPayload, token, loc);

      if ((data as any).error) {
        setError((data as any).error);
      } else {
        setResultado(data as DiagnosticoResult);
      }
    } catch (err) {
      console.error(err);
      setError("Error enviando diagnóstico");
    } finally {
      setLoading(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Botón cámara */}
      <TouchableOpacity style={styles.btnPrimary} onPress={pickImage}>
        <Text style={styles.btnText}>📷  Tomar Foto</Text>
      </TouchableOpacity>

      {/* Preview de imagen */}
      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          style={styles.preview}
          resizeMode="cover"
        />
      )}

      {/* Botón diagnóstico */}
      <TouchableOpacity
        style={[styles.btnPrimary, styles.btnGreen]}
        onPress={handleDiagnostico}
        disabled={loading}
      >
        <Text style={styles.btnText}>🔍  Enviar Diagnóstico</Text>
      </TouchableOpacity>

      {/* Indicador de carga */}
      {loading && (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginVertical: 12 }} />
      )}

      {/* Error */}
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      {/* Resultado */}
      {resultado && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Resultado del Diagnóstico</Text>
          <Text style={styles.resultRow}>
            <Text style={styles.label}>Usuario: </Text>{resultado.usuario}
          </Text>
          <Text style={styles.resultRow}>
            <Text style={styles.label}>Diagnóstico: </Text>{resultado.diagnostico}
          </Text>
          <Text style={styles.resultRow}>
            <Text style={styles.label}>Confianza: </Text>{resultado.confianza}%
          </Text>
          <Text style={styles.resultRow}>
            <Text style={styles.label}>Recomendación: </Text>{resultado.recomendacion}
          </Text>
          {resultado.ubicacion && (
            <Text style={styles.resultRow}>
              <Text style={styles.label}>Ubicación: </Text>
              {resultado.ubicacion.latitud}, {resultado.ubicacion.longitud}
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

// ── Estilos ────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
    gap: 12,
  },
  btnPrimary: {
    backgroundColor: "#1976D2",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnGreen: {
    backgroundColor: "#388E3C",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: 10,
    marginVertical: 4,
  },
  errorText: {
    color: "#d32f2f",
    backgroundColor: "#ffebee",
    padding: 10,
    borderRadius: 8,
    textAlign: "center",
  },
  resultCard: {
    marginTop: 10,
    padding: 16,
    backgroundColor: "#e0f7fa",
    borderRadius: 12,
    gap: 6,
  },
  resultTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 6,
    color: "#00695c",
  },
  resultRow: {
    fontSize: 14,
    color: "#333",
  },
  label: {
    fontWeight: "600",
  },
});

export default VerDiagnosticoScreen;