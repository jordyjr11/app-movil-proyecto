import { useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import * as SecureStore from 'expo-secure-store';

export default function Index() {

  useEffect(() => {

    const verificarSesion = async () => {

      try {

        const token = await SecureStore.getItemAsync("token");

        if (token) {
          router.replace("/home");
        } else {
          router.replace("/login");
        }

      } catch (error) {

        console.log("Error al acceder a AsyncStorage:", error);
        router.replace("/login");

      }

    };

    verificarSesion();

  }, []);

  return (
    <View style={{flex:1,justifyContent:"center",alignItems:"center"}}>
      <ActivityIndicator size="large" />
      <Text>Cargando...</Text>
    </View>
  );
}