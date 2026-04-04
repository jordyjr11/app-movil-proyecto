import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

export const useCamera = () => {
  const [image, setImage] = useState<string | null>(null);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) throw new Error('Permiso de cámara denegado');

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) setImage(result.assets[0].uri);
  };

  return { image, takePhoto };
};