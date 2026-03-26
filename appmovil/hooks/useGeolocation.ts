import * as Location from 'expo-location';
import { useState } from 'react';

export const useGeolocation = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  const requestPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  };

  const getLocation = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) throw new Error('Permiso de ubicación denegado');

    const currentLocation = await Location.getCurrentPositionAsync({});
    setLocation(currentLocation);
  };

  return { location, getLocation };
};