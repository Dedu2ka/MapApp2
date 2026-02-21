import React, { useState } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Image,
  TouchableOpacity,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { MarkerItem } from "../../types";
import { useDatabase } from "../../contexts/DatabaseContext";

export default function MarkerDetailsScreen({
  marker,
  markers,
  setMarkers,
  onClose,
}: {
  marker: MarkerItem;
  markers: MarkerItem[];
  setMarkers: React.Dispatch<React.SetStateAction<MarkerItem[]>>;
  onClose: () => void;
}) {
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const db = useDatabase(); // Получаем доступ к методам работы с базой данных через контекст

  // Функция выбора изображения и сохранения в базе
  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Ошибка", "Нет доступа к галерее");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });

      if (!result.canceled && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        const imageId = await db.addImage(Number(marker.id), uri);// Сохраняем изображение в базе данных и получаем id записи

        if (!imageId) {
          Alert.alert("Ошибка", "Не удалось добавить изображение в базу");
          return;
        }

        const newImages = [...marker.images, { id: imageId.toString(), uri }];
        const updatedMarker = { ...marker, images: newImages };
        setMarkers(markers.map((m) => (m.id === marker.id ? updatedMarker : m)));
      }
    } catch {
      Alert.alert("Ошибка", "Не удалось выбрать изображение");
    }
  };

  // Функция удаления маркера
  const deleteMarker = async () => {
    Alert.alert("Удалить маркер?", "Вы точно хотите удалить этот маркер?", [
      { text: "Отмена", style: "cancel" },
      {
        text: "Удалить",
        style: "destructive",
        onPress: async () => {
          try {
            const success = await db.deleteMarker(Number(marker.id));//Удаляем если получилось, то success true
            if (success) {
              setMarkers(markers.filter((m) => m.id !== marker.id));
              onClose();
            } else {
              Alert.alert("Ошибка", "Не удалось удалить маркер");
            }
          } catch {
            Alert.alert("Ошибка", "Не удалось удалить маркер");
          }
        },
      },
    ]);
  };

  // Функция удаления изображения
  const deleteImage = async (imageId: string | null) => {
    if (!imageId) {
      Alert.alert("Ошибка", "ID изображения отсутствует");
      return;
    }
    try {
      const success = await db.deleteImage(Number(imageId));//Удаляем если получилось, то success true
      if (success) {
        const newImages = marker.images.filter((img) => img.id !== imageId);
        const updatedMarker = { ...marker, images: newImages };
        setMarkers(markers.map((m) => (m.id === marker.id ? updatedMarker : m)));
      } else {
        Alert.alert("Ошибка", "Не удалось удалить изображение");
      }
    } catch {
      Alert.alert("Ошибка", "Не удалось удалить изображение");
    }
  };

  return (
    <View style={styles.container}>
      {/* Шапка */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Информация о маркере</Text>
      </View>

      {/* Прокручиваемый контент */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.coords}>Широта: {marker.latitude.toFixed(6)}</Text>
        <Text style={styles.coords}>Долгота: {marker.longitude.toFixed(6)}</Text>

        <Button title="Добавить изображение" onPress={pickImage} />

        {marker.images.length === 0 ? (
          <Text style={styles.noImages}>Нет изображений</Text>
        ) : (
          marker.images.map((img) => (
            <TouchableOpacity
              key={img.id}
              onPress={() => setPreviewImage(img.uri)}
              style={styles.imageContainer}
            >
              <Image source={{ uri: img.uri }} style={styles.image} />
              <Button
                title="Удалить"
                color="red"
                onPress={() => deleteImage(img.id)}
              />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Подвал */}
      <View style={styles.footer}>
        <View style={{ marginBottom: 10 }}>
          <Button title="Удалить маркер" color="red" onPress={deleteMarker} />
        </View>
        <Button title="Назад" onPress={onClose} />
      </View>

      {/* Модальное окно просмотра изображения */}
      <Modal visible={!!previewImage} transparent={true}>
        <View style={styles.modalBackground}>
          <Image source={{ uri: previewImage || "" }} style={styles.previewImage} />
          <Button title="Закрыть" onPress={() => setPreviewImage(null)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  header: { padding: 16, backgroundColor: "black", alignItems: "center" },
  headerText: { color: "white", fontSize: 18, fontWeight: "bold" },
  scrollContent: { padding: 16, paddingBottom: 100 },
  coords: { fontSize: 16, marginBottom: 8, color: "white", fontWeight: "bold" },
  footer: { padding: 16, backgroundColor: "black" },
  imageContainer: { marginVertical: 10 },
  image: { width: "100%", height: 200, borderRadius: 8 },
  noImages: { textAlign: "center", marginTop: 20, color: "gray" },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  previewImage: { width: "90%", height: "70%", borderRadius: 12, resizeMode: "contain" },
});