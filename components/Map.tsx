import React, { useState } from "react";
import { View, StyleSheet, ActivityIndicator, Alert } from "react-native";
import MapView, { Marker as MapMarker } from "react-native-maps";
import { MarkerItem } from "../types";
import { useDatabase } from "../contexts/DatabaseContext";

export default function Map({
  markers,
  setMarkers,
  onMarkerPress,
  region,
  onRegionChangeComplete,
}: {
  markers: MarkerItem[];
  setMarkers: React.Dispatch<React.SetStateAction<MarkerItem[]>>;
  onMarkerPress: (id: string) => void;
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  onRegionChangeComplete: (region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  }) => void;
}) {
  const [mapReady, setMapReady] = useState(false);
  const db = useDatabase();   // Получаем объект базы данных через контекст(функции и тд)

  const handleLongPress = async (event: any) => {
    try {
      const { latitude, longitude } = event.nativeEvent.coordinate;

      // Добавляем маркер в базу через контекст
      const insertId = await db.addMarker(latitude, longitude);
      if (!insertId) {
        Alert.alert("Ошибка", "Не удалось добавить маркер в базу");
        return;
      }

      const newMarker: MarkerItem = {
        id: insertId.toString(),
        latitude,
        longitude,
        images: [],
      };

      setMarkers([...markers, newMarker]);
    } catch (err) {
      console.error("Не удалось добавить маркер:", err);
      Alert.alert("Ошибка", "Не удалось добавить маркер");
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
        onLongPress={handleLongPress}
        onMapReady={() => setMapReady(true)}
      >
        {markers.map((marker) => (
          <MapMarker
            key={marker.id}
            coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
            onPress={() => onMarkerPress(marker.id)}
          />
        ))}
      </MapView>

      {!mapReady && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#1E90FF" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.5)",
  },
});