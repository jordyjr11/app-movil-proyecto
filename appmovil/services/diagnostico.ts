import { API_URL } from "../constants/api";

export const enviarDiagnostico = async (photo: any, token: string, location: any) => {
  try {
    const formData = new FormData();

    formData.append("foto", {
      uri: photo.uri,
      type: "image/jpeg",
      name: "cultivo.jpg",
    } as any);

    formData.append("latitud", String(location?.coords?.latitude || ""));
    formData.append("longitud", String(location?.coords?.longitude || ""));

    const response = await fetch(`${API_URL}/api/diagnostico/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();
    return data;

  } catch (error: any) {
    console.error("Error enviando diagnóstico:", error.message);
    return { error: "No se pudo enviar el diagnóstico" };
  }
};