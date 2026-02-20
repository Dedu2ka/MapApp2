import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import Map from "../components/Map"; // Импортируем компонент карты, который отображает маркеры
import MarkerDetailsScreen from "./marker/[id]"; // Импортируем экран с деталями маркера
import { MarkerItem } from "../types"; // Импортируем типы для маркеров
import { DatabaseProvider, useDatabase } from "../contexts/DatabaseContext";

// Внутренний компонент, который использует базу данных
function MapScreenInner() {
  const db = useDatabase(); // Используем контекст базы данных

  const [markers, setMarkers] = useState<MarkerItem[]>([]); // Состояние для всех маркеров
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null); // Выбранный маркер
  const [mapRegion, setMapRegion] = useState({
    latitude: 55.7558,
    longitude: 37.6173,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  }); // Состояние региона карты

  // Загружаем маркеры и изображения после готовности базы данных
  useEffect(() => {
    if (db.isLoading) return; // Ждём, пока база инициализируется

    db.getMarkers()
      .then(async (markersFromDb) => {
        const markersWithImages = await Promise.all(
          markersFromDb.map(async (m) => ({
            ...m,
            images: await db.getMarkerImages(Number(m.id)), // Загружаем изображения для каждого маркера
          }))
        );
        setMarkers(markersWithImages); // Обновляем состояние маркеров
      })
      .catch((err) => console.error("Ошибка загрузки маркеров:", err));
  }, [db.isLoading]);

  // Находим выбранный маркер
  const selectedMarker = markers.find((m) => m.id === selectedMarkerId) || undefined;

  return (
    <View style={styles.container}>
      {/* Если база ещё загружается — показываем индикатор */}
      {db.isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: "white" }}>Загрузка базы данных...</Text>
        </View>
      ) : selectedMarkerId && selectedMarker ? (
        // Если выбран маркер — показываем экран деталей
        <MarkerDetailsScreen
          marker={selectedMarker}
          markers={markers}
          setMarkers={setMarkers}
          onClose={() => setSelectedMarkerId(null)}
        />
      ) : (
        // Иначе — показываем карту
        <Map
          markers={markers}
          setMarkers={setMarkers}
          onMarkerPress={(id: string) => setSelectedMarkerId(id)}
          region={mapRegion}
          onRegionChangeComplete={(region) => setMapRegion(region)}
        />
      )}
    </View>
  );
}

// Основной компонент, оборачиваем в DatabaseProvider
export default function MapScreen() {
  return (
    <DatabaseProvider>
      <MapScreenInner />
    </DatabaseProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});